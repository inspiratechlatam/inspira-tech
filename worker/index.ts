/**
 * Servidor en Cloudflare Workers. Atiende /api/*; el resto es la web compilada (dist).
 */
import { neon } from "@neondatabase/serverless";
import { syncLeads, syncOutstanding } from "./airtable";
import { handleCountdown } from "./contador";
import { sendOutstandingWelcomes } from "./email";
import { airtableEnabled, emailEnabled, json, type Env, type Sql } from "./env";
import { syncContacts } from "./resend-contactos";
import { handleEnrollment } from "./inscripciones";
import { handleLead } from "./leads";
import { handlePrice } from "./price";
import { handleWebhook } from "./webhook";

type Context = { waitUntil: (task: Promise<unknown>) => void };

const connect = (env: Env): Sql | null => {
  if (!env.DATABASE_URL) return null;
  const sql = neon(env.DATABASE_URL);
  // El límite de tiempo (por consulta) evita que la persona se quede en "Enviando..." si la base no responde.
  return (strings, ...values) =>
    sql.query(
      strings.reduce((text, part, i) => `${text}$${i}${part}`),
      values,
      { fetchOptions: { signal: AbortSignal.timeout(10_000) } },
    );
};

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    const defer = (task: Promise<unknown>) => ctx.waitUntil(task);
    if (pathname === "/api/inscripciones") return handleEnrollment(request, connect(env), { env, defer });
    if (pathname === "/api/recursos") return handleLead(request, connect(env), { env, defer });
    if (pathname === "/api/webhooks/mercadopago") return handleWebhook(request, env, connect(env), defer);
    if (pathname === "/api/contador.gif" && request.method === "GET") return handleCountdown();
    if (pathname === "/api/precio" &&request.method === "GET") return handlePrice(env, connect(env));
    return json({ ok: false, reason: "not_found" }, 404);
  },

  /** Cada hora: reintenta la copia a Airtable y los correos que hayan quedado pendientes. */
  async scheduled(_event: unknown, env: Env, ctx: Context) {
    const sql = airtableEnabled(env) || emailEnabled(env) ? connect(env) : null;
    if (!sql) return;
    ctx.waitUntil(syncOutstanding(sql, env));
    ctx.waitUntil(syncLeads(sql, env));
    ctx.waitUntil(syncContacts(sql, env));
    ctx.waitUntil(sendOutstandingWelcomes(sql, env));
  },
};
