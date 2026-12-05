/**
 * Servidor en Cloudflare Workers. Atiende /api/*; el resto es la web compilada (dist).
 */
import { neon } from "@neondatabase/serverless";
import { handleEnrollment, json, type Sql } from "./inscripciones";

type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  /** Secreto: cadena de conexión de Neon. Se configura en Cloudflare, nunca en el repositorio. */
  DATABASE_URL?: string;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/inscripciones") {
      // El límite de tiempo evita que la persona se quede en "Enviando..." si la base no responde.
      const sql = env.DATABASE_URL
        ? (neon(env.DATABASE_URL, { fetchOptions: { signal: AbortSignal.timeout(10_000) } }) as unknown as Sql)
        : null;
      return handleEnrollment(request, sql);
    }
    if (pathname.startsWith("/api/")) return json({ ok: false, reason: "not_found" }, 404);

    return env.ASSETS.fetch(request);
  },
};
