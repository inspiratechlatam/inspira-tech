/** Consulta SQL con parámetros (plantilla etiquetada), como la que entrega el driver de Neon. */
export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<any>;

/** Secretos: se configuran en Cloudflare, nunca en el repositorio. */
export type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  DATABASE_URL?: string;
  /** Mercado Pago. El pago se activa solo si están los dos. */
  MP_ACCESS_TOKEN?: string;
  MP_WEBHOOK_SECRET?: string;
  /** Airtable. La copia se activa solo si están los dos. */
  AIRTABLE_TOKEN?: string;
  AIRTABLE_BASE_ID?: string;
  /** Cloudflare Turnstile (anti-spam). Opcional. */
  TURNSTILE_SECRET_KEY?: string;
  /** Resend. Activa el correo de bienvenida y la copia de interesados a contactos (esta pide "Full access"). */
  RESEND_API_KEY?: string;
  /** Solo para probar el cobro: a estos correos (separados por coma) se les cobra TEST_PRICE. Borrar después. */
  TEST_EMAIL?: string;
};

export const isTestEmail = (env: Partial<Env>, correo: string) =>
  (env.TEST_EMAIL ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .includes(correo.trim().toLowerCase());

export const emailEnabled = (env: Partial<Env>) => Boolean(env.RESEND_API_KEY);

export const paymentsEnabled = (env: Partial<Env>) => Boolean(env.MP_ACCESS_TOKEN && env.MP_WEBHOOK_SECRET);
export const airtableEnabled = (env: Partial<Env>) => Boolean(env.AIRTABLE_TOKEN && env.AIRTABLE_BASE_ID);

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
