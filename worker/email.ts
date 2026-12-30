/**
 * Correo de bienvenida (Resend). Solo se envía a quien ya pagó, una vez.
 * Si falla, la tarea programada lo vuelve a intentar.
 */
import { CONTACT_EMAIL, program } from "../src/config/program";
import { EMAIL_FROM } from "./config";
import { emailEnabled, type Env, type Sql } from "./env";
import { errorText, logError, logEvent } from "./log";
import type { Fetch } from "./mercadopago";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const SITE = "https://www.inspiratech.lat";
const FONT = "font-family:Poppins,'Segoe UI',Helvetica,Arial,sans-serif;";

/** Diseño con los colores de la web. Tablas y estilos en línea: así se ve igual en Gmail y Outlook. */
const welcomeHtml = (nombre: string, monto: number) => {
  const detail = (label: string, value: string) =>
    `<tr><td style="${FONT}padding:10px 0;border-bottom:1px solid #e6e8f5;font-size:13px;color:#64748b;">${label}</td>` +
    `<td align="right" style="${FONT}padding:10px 0;border-bottom:1px solid #e6e8f5;font-size:14px;font-weight:600;color:#040535;">${value}</td></tr>`;
  const step = (n: number, text: string) =>
    `<tr><td width="40" valign="top" style="padding:0 0 14px;"><div style="${FONT}width:28px;height:28px;line-height:28px;border-radius:14px;background:#4740ff;color:#ffffff;text-align:center;font-size:13px;font-weight:700;">${n}</div></td>` +
    `<td valign="top" style="${FONT}padding:3px 0 14px;font-size:14px;line-height:22px;color:#334155;">${text}</td></tr>`;

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tu cupo está confirmado</title></head>
<body style="margin:0;padding:0;background:#f1f3fb;">
<div style="display:none;max-height:0;overflow:hidden;">Estos son tus siguientes pasos.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f1f3fb"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;">
  <tr><td align="center" bgcolor="#040535" style="background:#040535;background-image:linear-gradient(135deg,#040535,#4740ff);padding:32px 28px 36px;">
    <img src="${SITE}/images/logo-navbar.png" alt="Inspira Tech" height="32" style="display:block;height:32px;width:auto;border:0;${FONT}color:#ffffff;font-size:20px;font-weight:700;">
    <p style="${FONT}margin:28px 0 0;font-size:26px;line-height:34px;font-weight:700;color:#ffffff;">¡Tu cupo está <span style="color:#2ae5dc;">confirmado</span>!</p>
    <p style="${FONT}margin:8px 0 0;font-size:14px;color:#dfe1ff;">${escapeHtml(program.name)}</p>
  </td></tr>
  <tr><td style="height:5px;line-height:5px;font-size:0;background:#2ae5dc;background-image:linear-gradient(90deg,#14e478,#2ae5dc);">&nbsp;</td></tr>
  <tr><td style="padding:32px 28px 8px;">
    <p style="${FONT}margin:0 0 12px;font-size:18px;font-weight:600;color:#040535;">Hola ${escapeHtml(nombre)}:</p>
    <p style="${FONT}margin:0 0 20px;font-size:15px;line-height:24px;color:#334155;">Recibimos tu pago de S/${monto}. Ya tienes tu cupo en ${escapeHtml(program.name)} (${escapeHtml(program.cohort)}).</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f8ff;border-radius:14px;"><tr><td style="padding:6px 18px 10px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${detail("Cohorte", escapeHtml(program.cohort))}
        ${detail("Sesiones", `${program.sessions} en vivo, una cada sábado`)}
        ${detail("Pago recibido", `S/${monto}`)}
      </table>
    </td></tr></table>
    <p style="${FONT}margin:28px 0 14px;font-size:16px;font-weight:700;color:#040535;">¿Qué sigue?</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${step(1, "Te escribiremos con los siguientes pasos.")}
      ${step(2, "Te sumaremos a la comunidad de WhatsApp del programa.")}
      ${step(3, "Te confirmaremos la fecha de inicio.")}
    </table>
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:14px auto 8px;"><tr><td bgcolor="#2ae5dc" style="border-radius:999px;">
      <a href="${SITE}/#contenido" style="${FONT}display:inline-block;padding:14px 32px;font-size:14px;font-weight:700;color:#040535;text-decoration:none;">Ver el contenido del programa</a>
    </td></tr></table>
    <p style="${FONT}margin:22px 0 24px;font-size:14px;line-height:22px;color:#334155;">Si tienes dudas, responde este correo o escríbenos a <a href="mailto:${CONTACT_EMAIL}" style="color:#4740ff;">${CONTACT_EMAIL}</a>.<br><br>¡Nos vemos pronto!<br><strong style="color:#040535;">Equipo Inspira Tech</strong></p>
  </td></tr>
  <tr><td align="center" bgcolor="#040535" style="background:#040535;padding:20px 28px;">
    <p style="${FONT}margin:0;font-size:12px;line-height:20px;color:#b8bbe0;">
      <a href="${SITE}" style="color:#2ae5dc;text-decoration:none;">inspiratech.lat</a> &nbsp;·&nbsp;
      <a href="${SITE}/terminos" style="color:#b8bbe0;">Términos</a> &nbsp;·&nbsp;
      <a href="${SITE}/privacidad" style="color:#b8bbe0;">Privacidad</a>
    </p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
};

export const welcomeMessage = (nombre: string, monto: number) => {
  const paragraphs = [
    `Hola ${nombre}:`,
    `Recibimos tu pago de S/${monto}. Ya tienes tu cupo en ${program.name} (${program.cohort}).`,
    `Son ${program.sessions} sesiones en vivo, una cada sábado. Te confirmaremos la fecha de inicio.`,
    "Te escribiremos con los siguientes pasos y te sumaremos a la comunidad de WhatsApp del programa.",
    `Si tienes dudas, responde este correo o escríbenos a ${CONTACT_EMAIL}.`,
    "¡Nos vemos pronto!\nEquipo Inspira Tech",
  ];
  return {
    subject: `¡Tu cupo está confirmado! ${program.name}`,
    text: paragraphs.join("\n\n"),
    html: welcomeHtml(nombre, monto),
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
    logEvent("correo_enviado", { inscripcion: id });
    return true;
  } catch (error) {
    logError("correo_fallido", { inscripcion: id, error: errorText(error) });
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
