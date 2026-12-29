/**
 * POST /api/recursos: guarda nombre, correo y celular de quien pide un recurso gratuito.
 * El recurso se muestra en la web después de enviar el formulario.
 */
import { z } from "zod";
import { syncLeads } from "./airtable";
import { airtableEnabled, json, type Env, type Sql } from "./env";
import type { Fetch } from "./mercadopago";
import { syncContacts } from "./resend-contactos";
import { verifyTurnstile } from "./turnstile";

const MAX_BODY_BYTES = 4_000;
const utmValue = z.string().max(100).optional();

const schema = z.object({
  nombre: z.string().trim().min(2).max(60),
  correo: z.string().trim().toLowerCase().email().max(120),
  celular: z.string().regex(/^\+[0-9]{7,18}$/),
  recurso: z.string().trim().min(1).max(60).regex(/^[a-z0-9-]+$/),
  acepto: z.literal(true),
  utm: z
    .object({ utm_source: utmValue, utm_medium: utmValue, utm_campaign: utmValue, utm_content: utmValue, utm_term: utmValue })
    .default({}),
  /** Campo trampa: las personas no lo ven; si llega lleno, es un bot. */
  website: z.string().max(200).optional(),
  turnstileToken: z.string().max(2048).optional(),
});

type Options = { env?: Partial<Env>; now?: Date; defer?: (task: Promise<unknown>) => void; fetchFn?: Fetch };

export const handleLead = async (request: Request, sql: Sql | null, options: Options = {}) => {
  const { env = {}, now = new Date(), defer = () => {}, fetchFn = fetch } = options;

  if (request.method !== "POST") return json({ ok: false, reason: "method_not_allowed" }, 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false, reason: "forbidden" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ ok: false, reason: "invalid" }, 415);

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, reason: "invalid" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, reason: "invalid" }, 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ ok: false, reason: "invalid" }, 400);
  const data = parsed.data;

  if (data.website) return json({ ok: true });
  if (!sql) return json({ ok: false, reason: "not_configured" }, 503);

  if (env.TURNSTILE_SECRET_KEY) {
    const human = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, data.turnstileToken ?? "", request.headers.get("cf-connecting-ip"), fetchFn);
    if (!human) return json({ ok: false, reason: "captcha" }, 403);
  }

  try {
    await sql`
      insert into leads_recursos (correo, nombre, celular, recurso, utm, acepto_en)
      values (${data.correo}, ${data.nombre}, ${data.celular}, ${data.recurso}, ${JSON.stringify(data.utm)}::jsonb, ${now.toISOString()})
      on conflict (recurso, correo) do update set nombre = excluded.nombre, celular = excluded.celular, utm = excluded.utm,
        airtable_sincronizado_en = null`;
  } catch (error) {
    // Sin datos personales en los registros del servidor.
    console.error("recursos: error al guardar", (error as { code?: string })?.code ?? "desconocido");
    return json({ ok: false, reason: "error" }, 500);
  }
  if (airtableEnabled(env)) defer(syncLeads(sql, env, fetchFn));
  defer(syncContacts(sql, env, fetchFn));
  return json({ ok: true });
};
