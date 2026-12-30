/**
 * POST /api/webhooks/mercadopago: única vía para marcar una inscripción como pagada.
 * Nunca se confía en el contenido de la notificación: se verifica la firma y se consulta la orden.
 *
 * Estados de la orden (API de Orders de Checkout Pro):
 *   processed (accredited)  pago aprobado          -> pagado
 *   failed                  pago rechazado         -> sigue pendiente, con el motivo anotado
 *   refunded                devuelta por completo  -> reembolsado
 *   created / processing / action_required / canceled -> sin cambios (se espera otro aviso)
 */
import { program } from "../src/config/program";
import { syncInscription } from "./airtable";
import { CURRENCY, TEST_PRICE } from "./config";
import { sendWelcome } from "./email";
import { airtableEnabled, isTestEmail, json, paymentsEnabled, type Env, type Sql } from "./env";
import { errorText, logError, logEvent, redact } from "./log";
import { getOrder, inscripcionIdFrom, verifySignature, type Fetch, type Order } from "./mercadopago";

// Cualquier tramo vale: la orden pudo crearse justo antes de que subiera el precio.
const PRICES: number[] = program.priceTiers.map((t) => t.pen);

/** El pago que cobró la orden; si no se informa, se usa el ID de la propia orden. */
const chargedPaymentId = (order: Order) => {
  const payments = order.transactions?.payments ?? [];
  const charged = payments.find((p) => p.status === "processed" || p.status === "refunded") ?? payments[payments.length - 1];
  return String(charged?.id ?? order.id);
};

/** Aplica el estado de una orden a su inscripción. Se puede repetir sin duplicar nada. */
export const applyOrder = async (sql: Sql, order: Order, env: Partial<Env> = {}) => {
  const id = inscripcionIdFrom(order.external_reference);
  if (!id) return { id: null, result: "sin_referencia", before: null };
  const paymentId = chargedPaymentId(order);

  const [row] = await sql`
    select estado, monto::float8 as monto, mp_payment_id, correo from inscripciones where id = ${id}`;
  if (!row) return { id: null, result: "sin_inscripcion", before: null };
  /** El resultado, con lo que había en la base antes de aplicarlo. */
  const done = (result: string) => ({ id, result, before: { estado: row.estado, monto: row.monto, pago: row.mp_payment_id } });

  if (order.status === "processed") {
    const amount = Number(order.total_paid_amount ?? order.total_amount);
    const expected = Number(row.monto);
    const validPrice = PRICES.includes(amount) || (amount === TEST_PRICE && isTestEmail(env, row.correo));
    if (order.currency !== CURRENCY || amount !== expected || !validPrice) {
      await sql`
        update inscripciones set observacion = ${`Revisar: pago ${paymentId} de ${amount} ${order.currency} no coincide`},
          actualizado_en = now()
        where id = ${id}`;
      return done("monto_no_coincide");
    }
    if (row.estado === "pagado") {
      if (row.mp_payment_id === paymentId) return done("ya_registrado");
      await sql`
        update inscripciones set pago_duplicado_id = ${paymentId},
          observacion = 'Revisar: hay un segundo pago aprobado, corresponde devolverlo', actualizado_en = now()
        where id = ${id}`;
      return done("pago_duplicado");
    }
    await sql`
      update inscripciones set estado = 'pagado', monto = ${amount}, moneda = ${order.currency},
        mp_payment_id = ${paymentId}, pagado_en = ${order.last_updated_date ?? new Date().toISOString()},
        reserva_vence_en = null, actualizado_en = now(),
        observacion = case when observacion like 'Último intento%' then null else observacion end
      where id = ${id} and estado <> 'pagado'`;
    return done("pagado");
  }

  if (order.status === "refunded" && row.mp_payment_id === paymentId) {
    await sql`update inscripciones set estado = 'reembolsado', actualizado_en = now() where id = ${id} and estado = 'pagado'`;
    return done("reembolsado");
  }

  // Un intento rechazado deja la inscripción pendiente para que pueda volver a intentar.
  // Se anota el motivo que informa Mercado Pago, para poder ayudar a la persona.
  // Tras un rechazo la orden puede quedar en "failed" o en "action_required / waiting_retry"; en ambos casos
  // el motivo está en el último pago.
  const lastPayment = (order.transactions?.payments ?? []).slice(-1)[0];
  const rejected = order.status === "failed" || (order.status === "action_required" && lastPayment?.status === "failed");
  if (rejected && row.estado === "pendiente") {
    const detail = lastPayment?.status_detail ?? order.status_detail ?? "sin detalle";
    const reason = `Último intento rechazado: ${detail} (${lastPayment?.payment_method?.id ?? "?"})`;
    await sql`update inscripciones set observacion = ${reason}, actualizado_en = now() where id = ${id}`;
    return done("rechazado");
  }
  return done("sin_cambios");
};

/** Cuerpo del aviso, solo para registrarlo: el estado real se consulta siempre en Mercado Pago. */
const readNotice = async (request: Request) => {
  const text = await request.text().catch(() => "");
  if (text.length > 20_000) return "[demasiado largo]";
  try {
    return redact(JSON.parse(text));
  } catch {
    return text ? "[no es JSON]" : null;
  }
};

export const handleWebhook = async (
  request: Request,
  env: Partial<Env>,
  sql: Sql | null,
  defer: (task: Promise<unknown>) => void,
  fetchFn: Fetch = fetch,
) => {
  if (request.method !== "POST") return json({ ok: false }, 405);
  if (!paymentsEnabled(env) || !sql) return json({ ok: false, reason: "not_configured" }, 503);

  const url = new URL(request.url);
  const dataId = url.searchParams.get("data.id");
  const type = url.searchParams.get("type") ?? url.searchParams.get("topic");
  // Solo se usa el evento "Order (Mercado Pago)"; los demás avisos se reconocen y se ignoran.
  // Lo que llega en la URL aún no está verificado: se recorta antes de registrarlo.
  const notice = { orden: dataId?.slice(0, 60), mp_request_id: request.headers.get("x-request-id")?.slice(0, 100) };
  if (type !== "order" || !dataId) {
    logEvent("webhook_ignorado", { ...notice, motivo: "otro_tipo", tipo: type?.slice(0, 40) });
    return json({ ok: true, ignored: true });
  }

  const valid = await verifySignature(env.MP_WEBHOOK_SECRET!, {
    signature: request.headers.get("x-signature"),
    requestId: request.headers.get("x-request-id"),
    dataId,
  });
  if (!valid) {
    logError("webhook_rechazado", {
      ...notice,
      motivo: request.headers.get("x-signature") ? "firma_invalida" : "sin_firma",
      firma_ts: /ts=(\d{1,16})/.exec(request.headers.get("x-signature") ?? "")?.[1],
    });
    return json({ ok: false, reason: "signature" }, 401);
  }

  const aviso = await readNotice(request);
  const startedAt = Date.now();
  logEvent("webhook_recibido", { ...notice, aviso });

  try {
    const order = await getOrder(env.MP_ACCESS_TOKEN!, dataId, fetchFn);
    if (!order) {
      logEvent("webhook_ignorado", { ...notice, motivo: "orden_no_encontrada" });
      return json({ ok: true, ignored: true });
    }
    const { id, result, before } = await applyOrder(sql, order, env);
    const payments = order.transactions?.payments ?? [];
    const lastPayment = payments[payments.length - 1];
    logEvent("webhook_procesado", {
      ...notice,
      inscripcion: id,
      resultado: result,
      base_antes: before,
      orden: order.id,
      orden_estado: order.status,
      orden_detalle: order.status_detail,
      pago: lastPayment?.id,
      pago_estado: lastPayment?.status,
      pago_detalle: lastPayment?.status_detail,
      medio: lastPayment?.payment_method?.id,
      medio_tipo: lastPayment?.payment_method?.type,
      intentos: payments.length,
      monto: order.total_amount,
      monto_pagado: order.total_paid_amount,
      duracion_ms: Date.now() - startedAt,
      // La orden completa, tal como la devuelve Mercado Pago.
      order: redact(order),
    });
    if (id && airtableEnabled(env)) defer(syncInscription(sql, env, id, fetchFn));
    // Solo envía si la inscripción está pagada y aún no recibió el correo.
    if (id) defer(sendWelcome(sql, env, id, fetchFn));
    return json({ ok: true });
  } catch (error) {
    logError("webhook_fallido", { ...notice, error: errorText(error) });
    return json({ ok: false }, 500); // Mercado Pago volverá a intentar
  }
};
