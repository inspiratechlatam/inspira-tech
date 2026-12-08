/**
 * POST /api/webhooks/mercadopago: única vía para marcar una inscripción como pagada.
 * Nunca se confía en el contenido de la notificación: se verifica la firma y se consulta el pago.
 */
import { program } from "../src/config/program";
import { syncInscription } from "./airtable";
import { CURRENCY, TEST_PRICE } from "./config";
import { sendWelcome } from "./email";
import { airtableEnabled, isTestEmail, json, paymentsEnabled, type Env, type Sql } from "./env";
import { getPayment, inscripcionIdFrom, verifySignature, type Fetch, type Payment } from "./mercadopago";

const PRICES: number[] = [program.earlyBird.price, program.regular.price];

/** Aplica el estado de un pago a su inscripción. Se puede repetir sin duplicar nada. */
export const applyPayment = async (sql: Sql, payment: Payment, env: Partial<Env> = {}) => {
  const id = inscripcionIdFrom(payment.external_reference);
  if (!id) return { id: null, result: "sin_referencia" };
  const paymentId = String(payment.id);

  const [row] = await sql`
    select estado, monto::float8 as monto, mp_payment_id, correo from inscripciones where id = ${id}`;
  if (!row) return { id: null, result: "sin_inscripcion" };

  if (payment.status === "approved") {
    const amount = Number(payment.transaction_amount);
    const expected = Number(payment.metadata?.monto ?? row.monto);
    const validPrice = PRICES.includes(amount) || (amount === TEST_PRICE && isTestEmail(env, row.correo));
    if (payment.currency_id !== CURRENCY || amount !== expected || !validPrice) {
      await sql`
        update inscripciones set observacion = ${`Revisar: pago ${paymentId} de ${amount} ${payment.currency_id} no coincide`},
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
      update inscripciones set estado = 'pagado', precio_tipo = ${tier}, monto = ${amount}, moneda = ${payment.currency_id},
        mp_payment_id = ${paymentId}, pagado_en = ${payment.date_approved ?? new Date().toISOString()},
        reserva_vence_en = null, actualizado_en = now(),
        observacion = case when observacion like 'Último intento%' then null else observacion end
      where id = ${id} and estado <> 'pagado'`;
    return { id, result: "pagado" };
  }

  if ((payment.status === "refunded" || payment.status === "charged_back") && row.mp_payment_id === paymentId) {
    await sql`update inscripciones set estado = 'reembolsado', actualizado_en = now() where id = ${id} and estado = 'pagado'`;
    return { id, result: "reembolsado" };
  }

  // Un intento rechazado deja la inscripción pendiente para que pueda volver a intentar.
  // Se anota el motivo que informa Mercado Pago, para poder ayudar a la persona.
  if (payment.status === "rejected" && row.estado === "pendiente") {
    const reason = `Último intento rechazado: ${payment.status_detail ?? "sin detalle"} (${payment.payment_method_id ?? "?"})`;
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
  // Otros avisos (por ejemplo merchant_order) no se usan.
  if (type !== "payment" || !dataId) return json({ ok: true, ignored: true });

  const valid = await verifySignature(env.MP_WEBHOOK_SECRET!, {
    signature: request.headers.get("x-signature"),
    requestId: request.headers.get("x-request-id"),
    dataId,
  });
  if (!valid) return json({ ok: false, reason: "signature" }, 401);

  try {
    const payment = await getPayment(env.MP_ACCESS_TOKEN!, dataId, fetchFn);
    if (!payment) return json({ ok: true, ignored: true });
    const { id, result } = await applyPayment(sql, payment, env);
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
