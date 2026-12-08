/** Mercado Pago (Checkout Pro): crear el cobro, consultar pagos y verificar notificaciones. */
import { program } from "../src/config/program";
import { CURRENCY, EXCLUDED_PAYMENT_TYPES, SEND_PAYER_TO_MP } from "./config";

const API = "https://api.mercadopago.com";

export type Fetch = typeof fetch;

/** Fecha en el formato ISO 8601 con zona horaria de Perú. */
const peruIso = (date: Date) => new Date(date.getTime() - 5 * 3600_000).toISOString().replace("Z", "-05:00");

export type PreferenceInput = {
  inscripcionId: string;
  nombre: string;
  apellidos: string;
  correo: string;
  precioTipo: "early_bird" | "regular";
  monto: number;
  expiresAt: Date;
  siteOrigin: string;
  celular: string;
  dni?: string;
};

/** Mercado Pago pide el código de país aparte; solo se separa con seguridad en los números de Perú. */
const payerPhone = (celular: string) =>
  celular.startsWith("+51") ? { phone: { area_code: "51", number: celular.slice(3) } } : {};

export const externalReference = (id: string) => `insc-${id}`;
export const inscripcionIdFrom = (reference: unknown) => /^insc-(\d+)$/.exec(String(reference ?? ""))?.[1] ?? null;

export const createPreference = async (token: string, input: PreferenceInput, fetchFn: Fetch = fetch) => {
  const isPublic = input.siteOrigin.startsWith("https://");
  const body = {
    items: [
      {
        id: input.precioTipo,
        title: `${program.name} · ${program.cohort}`,
        description: `Programa online en vivo de ${program.sessions} sesiones`,
        category_id: "learnings",
        quantity: 1,
        currency_id: CURRENCY,
        unit_price: input.monto,
      },
    ],
    ...(SEND_PAYER_TO_MP ? { payer: { name: input.nombre, surname: input.apellidos, email: input.correo, ...payerPhone(input.celular),
          ...(input.dni ? { identification: { type: "DNI", number: input.dni } } : {}) } } : {}),
    external_reference: externalReference(input.inscripcionId),
    statement_descriptor: "INSPIRATECH",
    metadata: { precio_tipo: input.precioTipo, monto: input.monto },
    back_urls: {
      success: `${input.siteOrigin}/gracias?estado=ok`,
      pending: `${input.siteOrigin}/gracias?estado=pendiente`,
      failure: `${input.siteOrigin}/gracias?estado=error`,
    },
    ...(isPublic
      ? { auto_return: "approved", notification_url: `${input.siteOrigin}/api/webhooks/mercadopago?source_news=webhooks` }
      : {}),
    // Sin modo binario: un pago dudoso puede quedar en revisión en vez de rechazarse al instante.
    binary_mode: false,
    payment_methods: { excluded_payment_types: EXCLUDED_PAYMENT_TYPES.map((id) => ({ id })) },
    expires: true,
    expiration_date_from: peruIso(new Date(Date.now() - 60_000)),
    expiration_date_to: peruIso(input.expiresAt),
  };

  const response = await fetchFn(`${API}/checkout/preferences`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`preferencia: HTTP ${response.status}`);
  const result = (await response.json()) as { id?: string; init_point?: string };
  if (!result.id || !result.init_point) throw new Error("preferencia: respuesta incompleta");
  return { id: result.id, checkoutUrl: result.init_point };
};

export type Payment = {
  id: number | string;
  status: string;
  transaction_amount: number;
  currency_id: string;
  external_reference?: string;
  date_approved?: string | null;
  status_detail?: string;
  payment_method_id?: string;
  metadata?: { precio_tipo?: string; monto?: number };
};

/** Devuelve null si el pago no existe. Lanza un error si Mercado Pago no responde bien. */
export const getPayment = async (token: string, id: string, fetchFn: Fetch = fetch): Promise<Payment | null> => {
  const response = await fetchFn(`${API}/v1/payments/${encodeURIComponent(id)}`, {
    headers: { authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`pago: HTTP ${response.status}`);
  return (await response.json()) as Payment;
};

const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

/**
 * Firma de las notificaciones (cabecera x-signature = "ts=...,v1=..."):
 * HMAC-SHA256 de "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" con la clave secreta.
 * Mismo cálculo que el validador del SDK oficial.
 */
export const verifySignature = async (
  secret: string,
  { signature, requestId, dataId }: { signature: string | null; requestId: string | null; dataId: string | null },
) => {
  const parts = Object.fromEntries(
    (signature ?? "").split(",").map((p) => {
      const [key, ...rest] = p.split("=");
      return [key.trim().toLowerCase(), rest.join("=").trim()];
    }),
  );
  if (!/^\d+$/.test(parts.ts ?? "") || !/^[0-9a-f]{64}$/i.test(parts.v1 ?? "")) return false;
  const manifest = [dataId && `id:${dataId}`, requestId && `request-id:${requestId}`, `ts:${parts.ts}`]
    .filter(Boolean)
    .join(";") + ";";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
  const received = parts.v1.toLowerCase();
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ received.charCodeAt(i);
  return difference === 0;
};
