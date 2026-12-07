/**
 * Correo de bienvenida (Resend). Solo se envía a quien ya pagó, una vez.
 * Si falla, la tarea programada lo vuelve a intentar.
 */
import { CONTACT_EMAIL, firstClassLabel, program } from "../src/config/program";
import { EMAIL_FROM } from "./config";
import { emailEnabled, type Env, type Sql } from "./env";
import type { Fetch } from "./mercadopago";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const welcomeMessage = (nombre: string, monto: number) => {
  const paragraphs = [
    `Hola ${nombre}:`,
    `Recibimos tu pago de S/${monto}. Ya tienes tu cupo en ${program.name} (${program.cohort}).`,
    `La primera clase es el ${firstClassLabel().toLowerCase()}. Son ${program.sessions} sesiones en vivo, una cada sábado.`,
    "Te escribiremos con los siguientes pasos y te sumaremos a la comunidad de WhatsApp del programa.",
    `Si tienes dudas, responde este correo o escríbenos a ${CONTACT_EMAIL}.`,
    "¡Nos vemos pronto!\nEquipo Inspira Tech",
  ];
  return {
    subject: `¡Tu cupo está confirmado! ${program.name}`,
    text: paragraphs.join("\n\n"),
    html: paragraphs.map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join(""),
  };
};

export const sendWelcome = async (sql: Sql, env: Partial<Env>, id: string, fetchFn: Fetch = fetch) => {
  if (!emailEnabled(env)) return false;
  try {
    const [row] = await sql`
      select nombre, correo, monto::float8 as monto from inscripciones
      where id = ${id} and estado = 'pagado' and correo_enviado_en is null`;
    if (!row) return false;
    const response = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
        // Si dos avisos llegan a la vez, Resend envía uno solo.
        "idempotency-key": `bienvenida-${id}`,
      },
      body: JSON.stringify({ from: EMAIL_FROM, to: [row.correo], reply_to: CONTACT_EMAIL, ...welcomeMessage(row.nombre, row.monto) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`resend: HTTP ${response.status}`);
    await sql`update inscripciones set correo_enviado_en = now() where id = ${id}`;
    return true;
  } catch (error) {
    console.error("correo: pendiente de reintento", id, (error as Error).message.slice(0, 120));
    return false;
  }
};

export const sendOutstandingWelcomes = async (sql: Sql, env: Partial<Env>, limit = 20, fetchFn: Fetch = fetch) => {
  if (!emailEnabled(env)) return 0;
  const rows = await sql`
    select id from inscripciones where estado = 'pagado' and correo_enviado_en is null
    order by pagado_en limit ${limit}`;
  let done = 0;
  for (const row of rows) if (await sendWelcome(sql, env, String(row.id), fetchFn)) done += 1;
  return done;
};
