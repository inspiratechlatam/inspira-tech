/**
 * Agrega a los contactos de Resend a quienes pidieron un recurso gratis, para que reciban las campañas.
 * Usa la importación por CSV: una sola petición sirve para uno o para cientos.
 * Necesita una clave de Resend con "Full access"; con una de solo envío Resend responde 401.
 */
import { emailEnabled, type Env, type Sql } from "./env";
import type { Fetch } from "./mercadopago";

const PER_RUN = 500;

const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;

export const syncContacts = async (sql: Sql, env: Partial<Env>, fetchFn: Fetch = fetch) => {
  if (!emailEnabled(env)) return 0;
  try {
    const rows = await sql`
      select id, correo, nombre from leads_recursos where resend_sincronizado_en is null order by id limit ${PER_RUN}`;
    if (!rows.length) return 0;

    // Una persona puede haber pedido varios recursos: va una sola vez.
    const contacts = new Map<string, string>();
    for (const r of rows) contacts.set(r.correo, String(r.nombre ?? "").trim().split(/\s+/)[0]);
    const csv = ["email,first_name", ...[...contacts].map(([email, name]) => `${cell(email)},${cell(name)}`)].join("\r\n");

    const body = new FormData();
    body.append("file", new Blob([csv], { type: "text/csv" }), "contactos.csv");
    body.append("column_map", JSON.stringify({ email: "email", first_name: "first_name" }));
    // "skip": a los que ya existen no se les toca, así quien se dio de baja sigue de baja.
    body.append("on_conflict", "skip");

    const response = await fetchFn("https://api.resend.com/contacts/imports", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}` },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      const detail = (await response.text()).replace(/\S+@\S+/g, "[correo]").slice(0, 200);
      throw new Error(`HTTP ${response.status} ${detail}`);
    }

    await sql`update leads_recursos set resend_sincronizado_en = now() where id = any(${rows.map((r: any) => r.id)})`;
    return rows.length;
  } catch (error) {
    // Sin datos personales en los registros; la tarea programada lo vuelve a intentar.
    console.error("resend: contactos pendientes de reintento", (error as Error).message.slice(0, 250));
    return 0;
  }
};
