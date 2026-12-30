import { program } from "../src/config/program";
import { EXCLUDED_PAYMENT_TYPES, SEND_PAYER_TO_MP, STATEMENT_DESCRIPTOR } from "./config";
import { errorText, logError, logEvent, redact, redactError } from "./log";

const API = "https://api.mercadopago.com";

const INTEGRATOR_ID = "dev_2fc21729fa9511f1a4a062c6f0f8adc6";

export type Fetch = typeof fetch;

export type BuyerHistory = {
  registeredAt: string;
  isFirstPurchase: boolean;
};

export type OrderInput = {
  inscripcionId: string;
  nombre: string;
  apellidos: string;
  correo: string;
  precioTipo: "early_bird" | "regular";
  monto: number;
  expiresInMinutes: number;
  siteOrigin: string;
  celular: string;
  dni?: string;
  deviceId?: string;
  history?: BuyerHistory;
  isTest?: boolean;
};

const money = (value: number) => value.toFixed(2);

const payerPhone = (celular: string) =>
  celular.startsWith("+51") ? { phone: { area_code: "51", number: celular.slice(3) } } : {};

export const externalReference = (id: string) => `insc-${id}`;
export const inscripcionIdFrom = (reference: unknown) => /^insc-(\d+)$/.exec(String(reference ?? ""))?.[1] ?? null;

type OrderAnswer = { id?: string; checkout_url?: string; errors?: { code?: string }[] } | null;
const readJson = (response: Response): Promise<OrderAnswer> => response.json().catch(() => null);

export const createOrder = async (token: string, input: OrderInput, fetchFn: Fetch = fetch) => {
  const isPublic = input.siteOrigin.startsWith("https://");
  const body = {
    type: "online",
    processing_mode: "manual",
    total_amount: money(input.monto),
    external_reference: externalReference(input.inscripcionId),
    description: `${program.name} · ${program.cohort}`,
    integration_data: { integrator_id: INTEGRATOR_ID },
    expiration_time: `PT${input.expiresInMinutes}M`,
    ...(SEND_PAYER_TO_MP
      ? {
          payer: {
            email: input.correo,
            first_name: input.nombre,
            last_name: input.apellidos,
            ...payerPhone(input.celular),
            ...(input.dni ? { identification: { type: "DNI", number: input.dni } } : {}),
          },
        }
      : {}),
    items: [
      {
        external_code: input.precioTipo,
        title: `${program.name} · ${program.cohort}`,
        description: `Programa online en vivo de ${program.sessions} sesiones`,
        category_id: "learnings",
        quantity: 1,
        unit_price: money(input.monto),
      },
    ],
    ...(input.history
      ? {
          additional_info: {
            "payer.registration_date": input.history.registeredAt,
            "payer.authentication_type": "WEB",
            "payer.is_prime_user": false,
            "payer.is_first_purchase_online": input.history.isFirstPurchase,
          },
        }
      : {}),
    config: {
      online: {
        success_url: `${input.siteOrigin}/gracias?estado=ok`,
        pending_url: `${input.siteOrigin}/gracias?estado=pendiente`,
        failure_url: `${input.siteOrigin}/gracias?estado=error`,
        ...(isPublic ? { auto_return: "approved" } : {}),
      },
      payment_method: { not_allowed_types: EXCLUDED_PAYMENT_TYPES },
      statement_descriptor: STATEMENT_DESCRIPTOR,
    },
  };

  const url = `${API}/v1/orders`;
  const headers = {
    authorization: `Bearer ${token}`,
    "content-type": "application/json",
    "x-idempotency-key": crypto.randomUUID(),
    ...(input.deviceId ? { "x-meli-session-id": input.deviceId } : {}),
  };
  const trace = {
    inscripcion: input.inscripcionId,
    monto: input.monto,
    precio_tipo: input.precioTipo,
    prueba: Boolean(input.isTest),
    device_id: input.deviceId ?? null,
  };
  logEvent("orden_solicitada", { ...trace, request: { method: "POST", url, headers: redact(headers), body: input.isTest ? body : redact(body) } });

  const startedAt = Date.now();
  const response = await fetchFn(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  }).catch((error) => {
    logError("orden_fallida", { ...trace, motivo: "sin_respuesta", error: errorText(error), duracion_ms: Date.now() - startedAt });
    throw error;
  });
  const result = await readJson(response);
  const answer = { http: response.status, mp_request_id: response.headers.get("x-request-id"), duracion_ms: Date.now() - startedAt };
  if (!response.ok) {
    const code = result?.errors?.[0]?.code ?? "sin_codigo";
    logError("orden_fallida", { ...trace, ...answer, motivo: code, response: redactError(result) });
    throw new Error(`orden: HTTP ${response.status} ${code}`);
  }
  if (!result?.id || !result.checkout_url) {
    logError("orden_fallida", { ...trace, ...answer, motivo: "respuesta_incompleta", response: redactError(result) });
    throw new Error("orden: respuesta incompleta");
  }
  logEvent("orden_creada", { ...trace, ...answer, orden: result.id, response: redact(result) });
  return { id: result.id, checkoutUrl: result.checkout_url };
};

export type OrderPayment = {
  id?: string;
  status?: string;
  status_detail?: string;
  amount?: string;
  paid_amount?: string;
  payment_method?: { id?: string; type?: string };
};

export type Order = {
  id: string;
  status: string;
  status_detail?: string;
  currency?: string;
  total_amount?: string;
  total_paid_amount?: string;
  external_reference?: string;
  last_updated_date?: string;
  transactions?: { payments?: OrderPayment[] };
};

export const getOrder = async (token: string, id: string, fetchFn: Fetch = fetch): Promise<Order | null> => {
  const candidates = [...new Set([id, id.toUpperCase()])];
  for (const candidate of candidates) {
    const response = await fetchFn(`${API}/v1/orders/${encodeURIComponent(candidate)}`, {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 404) continue;
    if (!response.ok) {
      const code = (await readJson(response))?.errors?.[0]?.code ?? "sin_codigo";
      throw new Error(`orden: HTTP ${response.status} ${code} (request ${response.headers.get("x-request-id") ?? "?"})`);
    }
    return (await response.json()) as Order;
  }
  return null;
};

const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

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
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const received = parts.v1.toLowerCase();
  const ids = dataId ? [...new Set([dataId.toLowerCase(), dataId])] : [null];
  for (const id of ids) {
    const manifest = [id && `id:${id}`, requestId && `request-id:${requestId}`, `ts:${parts.ts}`].filter(Boolean).join(";") + ";";
    const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
    let difference = 0;
    for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ received.charCodeAt(i);
    if (difference === 0) return true;
  }
  return false;
};
