/**
 * POST /api/inscripciones: valida los datos en el servidor y los guarda como "pendiente".
 */
import { z } from "zod";
import { COUNTRIES, MOTIVES, SOURCES, ageFrom } from "../src/config/enrollmentOptions";
import { getEnrollmentPhase, program } from "../src/config/program";

/** Consulta SQL con parámetros (plantilla etiquetada), como la que entrega el driver de Neon. */
export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>;

const MAX_BODY_BYTES = 10_000;

/** Fecha y hora actual en Perú, para calcular la edad igual que la ve la persona. */
const nowInPeru = (now: Date) => new Date(now.toLocaleString("en-US", { timeZone: "America/Lima" }));

const utmValue = z.string().max(100).optional();

const schema = z.object({
  nombre: z.string().trim().min(2).max(60),
  apellidos: z.string().trim().min(2).max(80),
  correo: z.string().trim().toLowerCase().email().max(120),
  celular: z.string().regex(/^\+[0-9]{7,18}$/),
  pais: z.enum(COUNTRIES),
  fechaNacimiento: z.string().max(10),
  motivos: z.array(z.enum(MOTIVES)).min(1).max(MOTIVES.length),
  fuente: z.enum(SOURCES),
  mayorEdad: z.literal(true),
  acepto: z.literal(true),
  utm: z
    .object({
      utm_source: utmValue,
      utm_medium: utmValue,
      utm_campaign: utmValue,
      utm_content: utmValue,
      utm_term: utmValue,
    })
    .default({}),
  /** Campo trampa: las personas no lo ven; si llega lleno, es un bot. */
  website: z.string().max(200).optional(),
});

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export const handleEnrollment = async (request: Request, sql: Sql | null, now: Date = new Date()) => {
  if (request.method !== "POST") return json({ ok: false, reason: "method_not_allowed" }, 405);

  // Solo se aceptan envíos hechos desde la propia web.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false, reason: "forbidden" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return json({ ok: false, reason: "invalid" }, 415);
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, reason: "invalid" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, reason: "invalid" }, 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return json({ ok: false, reason: "invalid", fields: parsed.error.issues.map((i) => i.path.join(".")) }, 400);
  }
  const data = parsed.data;

  const age = ageFrom(data.fechaNacimiento, nowInPeru(now));
  if (Number.isNaN(age) || age < program.minAge || age > 100) {
    return json({ ok: false, reason: "invalid", fields: ["fechaNacimiento"] }, 400);
  }

  if (data.website) return json({ ok: true });
  if (getEnrollmentPhase(now) === "closed") return json({ ok: false, reason: "closed" }, 409);
  if (!sql) return json({ ok: false, reason: "not_configured" }, 503);

  try {
    // Si la persona vuelve a enviar el formulario, se actualiza su registro pendiente.
    // Un registro pagado, becado, rechazado o reembolsado nunca se sobrescribe desde la web.
    await sql`
      insert into inscripciones
        (cohorte, nombre, apellidos, correo, celular, pais, fecha_nacimiento, motivos, fuente, utm, acepto_terminos_en)
      values
        (${program.cohort}, ${data.nombre}, ${data.apellidos}, ${data.correo}, ${data.celular}, ${data.pais},
         ${data.fechaNacimiento}, ${data.motivos}, ${data.fuente}, ${JSON.stringify(data.utm)}::jsonb, ${now.toISOString()})
      on conflict (cohorte, correo) do update set
        nombre = excluded.nombre,
        apellidos = excluded.apellidos,
        celular = excluded.celular,
        pais = excluded.pais,
        fecha_nacimiento = excluded.fecha_nacimiento,
        motivos = excluded.motivos,
        fuente = excluded.fuente,
        utm = excluded.utm,
        acepto_terminos_en = excluded.acepto_terminos_en,
        actualizado_en = now()
      where inscripciones.estado = 'pendiente' and inscripciones.tipo = 'pagante'
    `;
  } catch (error) {
    // Sin datos personales en los registros del servidor.
    console.error("inscripciones: error al guardar", (error as { code?: string })?.code ?? "desconocido");
    return json({ ok: false, reason: "error" }, 500);
  }

  // Misma respuesta si el correo ya existía: no revelamos quién está inscrito.
  return json({ ok: true });
};
