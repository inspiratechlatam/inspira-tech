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
import { getOrder, inscripcionIdFrom, verifySignature, type Fetch, type Order } from "./mercadopago";

const PRICES: number[] = [program.earlyBird.price, program.regular.price];

/** El pago que cobró la orden; si no se informa, se usa el ID de la propia orden. */
const chargedPaymentId = (order: Order) => {
  const payments = order.transactions?.payments ?? [];
  const charged = payments.find((p) => p.status === "processed" || p.status === "refunded") ?? payments[payments.length - 1];
  return String(charged?.id ?? order.id);
};

/** Aplica el estado de una orden a su inscripción. Se puede repetir sin duplicar nada. */
export const applyOrder = async (sql: Sql, order: Order, env: Partial<Env> = {}) => {
  const id = inscripcionIdFrom(order.external_reference);
  if (!id) return { id: null, result: "sin_referencia" };
  const paymentId = chargedPaymentId(order);

  const [row] = await sql`
    select estado, monto::float8 as monto, mp_payment_id, correo from inscripciones where id = ${id}`;
  if (!row) return { id: null, result: "sin_inscripcion" };

  if (order.status === "processed") {
    const amount = Number(order.total_paid_amount ?? order.total_amount);
    const expected = Number(row.monto);
    const validPrice = PRICES.includes(amount) || (amount === TEST_PRICE && isTestEmail(env, row.correo));
    if (order.currency !== CURRENCY || amount !== expected || !validPrice) {
      await sql`
        update inscripciones set observacion = ${`Revisar: pago ${paymentId} de ${amount} ${order.currency} no coincide`},
          actualizado_en = now()
        where id = ${id}`;
      return { id, result: "monto_no_coincide" };
    }
    if (row.estado === "pagado") {
      if (row.mp_payment_id === paymentId) return { id, result: "ya_registrado" };
      await sql`
        update inscripciones set pago_duplicado_id = ${paymentId},
          observacion = 'Revisar: hay un segundo pago aprobado, corresponde devolverlo', actualizado_en = now()
        where id = ${id}`;
      return { id, result: "pago_duplicado" };
    }
    const tier = amount === program.earlyBird.price ? "early_bird" : "regular";
    await sql`
      update inscripciones set estado = 'pagado', precio_tipo = ${tier}, monto = ${amount}, moneda = ${order.currency},
        mp_payment_id = ${paymentId}, pagado_en = ${order.last_updated_date ?? new Date().toISOString()},
        reserva_vence_en = null, actualizado_en = now(),
        observacion = case when observacion like 'Último intento%' then null else observacion end
      where id = ${id} and estado <> 'pagado'`;
    return { id, result: "pagado" };
  }

  if (order.status === "refunded" && row.mp_payment_id === paymentId) {
    await sql`update inscripciones set estado = 'reembolsado', actualizado_en = now() where id = ${id} and estado = 'pagado'`;
    return { id, result: "reembolsado" };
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
    return { id, result: "rechazado" };
  }
  return { id, result: "sin_cambios" };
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
  if (type !== "order" || !dataId) return json({ ok: true, ignored: true });

  const valid = await verifySignature(env.MP_WEBHOOK_SECRET!, {
    signature: request.headers.get("x-signature"),
    requestId: request.headers.get("x-request-id"),
    dataId,
  });
  if (!valid) return json({ ok: false, reason: "signature" }, 401);

  try {
    const order = await getOrder(env.MP_ACCESS_TOKEN!, dataId, fetchFn);
    if (!order) return json({ ok: true, ignored: true });
    const { id, result } = await applyOrder(sql, order, env);
    console.log("mercadopago:", result, id ?? "-");
    if (id && airtableEnabled(env)) defer(syncInscription(sql, env, id, fetchFn));
    // Solo envía si la inscripción está pagada y aún no recibió el correo.
    if (id) defer(sendWelcome(sql, env, id, fetchFn));
    return json({ ok: true });
  } catch (error) {
    console.error("mercadopago: no se pudo procesar", (error as Error).message.slice(0, 120));
    return json({ ok: false }, 500); // Mercado Pago volverá a intentar
  }
};
