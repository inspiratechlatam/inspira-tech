/** Mercado Pago (Checkout Pro con la API de Orders): crear el cobro, consultar la orden y verificar notificaciones. */
import { program } from "../src/config/program";
import { EXCLUDED_PAYMENT_TYPES, SEND_PAYER_TO_MP, STATEMENT_DESCRIPTOR } from "./config";
import { errorText, logError, logEvent, redact, redactError } from "./log";

const API = "https://api.mercadopago.com";

/** ID de integrador (developer) de Mercado Pago: identifica nuestra integración y mejora el puntaje de calidad. No es un secreto. */
const INTEGRATOR_ID = "dev_2fc21729fa9511f1a4a062c6f0f8adc6";

export type Fetch = typeof fetch;

/** Lo que sabemos de la persona como cliente de la web; Mercado Pago lo usa en su antifraude. */
export type BuyerHistory = {
  /** Fecha ISO 8601 de su primera inscripción. */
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
  /** Minutos que la orden sigue disponible para pagar. */
  expiresInMinutes: number;
  siteOrigin: string;
  celular: string;
  dni?: string;
  /** Identifica el dispositivo de quien paga; mejora la aprobación. */
  deviceId?: string;
  /** Si no se pudo consultar, la orden se crea igual, sin estos datos. */
  history?: BuyerHistory;
  /** Correo de TEST_EMAIL: los datos del comprador se muestran completos en los registros. */
  isTest?: boolean;
};

/** La API de Orders recibe los importes como texto con dos decimales. */
const money = (value: number) => value.toFixed(2);

/** Mercado Pago pide el código de país aparte; solo se separa con seguridad en los números de Perú. */
const payerPhone = (celular: string) =>
  celular.startsWith("+51") ? { phone: { area_code: "51", number: celular.slice(3) } } : {};

export const externalReference = (id: string) => `insc-${id}`;
export const inscripcionIdFrom = (reference: unknown) => /^insc-(\d+)$/.exec(String(reference ?? ""))?.[1] ?? null;

/** Cuerpo de la respuesta, o null si no es JSON. */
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
    // Identifica nuestra integración para la medición de calidad de Mercado Pago.
    // Va solo aquí: enviarlo también como cabecera x-integrator-id hizo fallar esa medición.
    integration_data: { integrator_id: INTEGRATOR_ID },
    // Duración ISO 8601 (por ejemplo PT15M): la orden vence junto con la reserva del cupo.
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
    // Mercado Pago espera estos nombres con el punto incluido, no objetos anidados.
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
    // Un intento nuevo = una orden nueva; si la petición se repite por red, no se duplica.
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
  // Lo que se le pide a Mercado Pago, para compararlo con su documentación. El token se oculta siempre;
  // los datos del comprador, salvo en una prueba propia.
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

/** Un intento de pago dentro de la orden. */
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

/** Devuelve null si la orden no existe. Lanza un error si Mercado Pago no responde bien. */
export const getOrder = async (token: string, id: string, fetchFn: Fetch = fetch): Promise<Order | null> => {
  // La API distingue mayúsculas: el ID real es ORD... Si el aviso trae otra forma, se reintenta en mayúsculas.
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

/**
 * Firma de las notificaciones (cabecera x-signature = "ts=...,v1=..."):
 * HMAC-SHA256 de "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" con la clave secreta.
 * El ID de una orden llega en mayúsculas (ORD...) y Mercado Pago lo firma en minúsculas.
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
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const received = parts.v1.toLowerCase();
  // Se acepta el ID en minúsculas (lo que indica la documentación) y tal cual llega
  // (lo que firma el simulador del panel). Ambas variantes dependen de la clave secreta.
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
