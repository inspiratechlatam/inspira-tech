export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<any>;

export type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  DATABASE_URL?: string;
  MP_ACCESS_TOKEN?: string;
  MP_WEBHOOK_SECRET?: string;
  AIRTABLE_TOKEN?: string;
  AIRTABLE_BASE_ID?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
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
