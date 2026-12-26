/**
 * POST /api/inscripciones: valida los datos en el servidor, los guarda como "pendiente"
 * y, si el pago está activado, devuelve el enlace de Mercado Pago.
 */
import { z } from "zod";
import { COUNTRIES, MOTIVES, SOURCES, ageFrom } from "../src/config/enrollmentOptions";
import { getEnrollmentPhase, getPriceTier, program } from "../src/config/program";
import { syncInscription } from "./airtable";
import { CURRENCY, EARLY_BIRD_SLOTS, RESERVATION_MINUTES, TEST_PRICE } from "./config";
import { airtableEnabled, isTestEmail, json, paymentsEnabled, type Env, type Sql } from "./env";
import { createOrder, type Fetch } from "./mercadopago";
import { verifyTurnstile } from "./turnstile";

const MAX_BODY_BYTES = 12_000;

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
  turnstileToken: z.string().max(2048).optional(),
  /** Solo para el antifraude de Mercado Pago: no se guarda ni se registra. */
  dni: z.string().regex(/^[0-9]{8}$/).optional(),
  /** Device ID de Mercado Pago (antifraude). Viaja como cabecera; si llega con otro formato se ignora. */
  deviceId: z.string().max(1000).regex(/^[\x21-\x7e]+$/).optional().catch(undefined),
});

type Options = {
  env?: Partial<Env>;
  now?: Date;
  /** Tareas que siguen después de responder (copia a Airtable). */
  defer?: (task: Promise<unknown>) => void;
  fetchFn?: Fetch;
};

export const handleEnrollment = async (request: Request, sql: Sql | null, options: Options = {}) => {
  const { env = {}, now = new Date(), defer = () => {}, fetchFn = fetch } = options;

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

  if (env.TURNSTILE_SECRET_KEY) {
    const human = await verifyTurnstile(
      env.TURNSTILE_SECRET_KEY,
      data.turnstileToken ?? "",
      request.headers.get("cf-connecting-ip"),
      fetchFn,
    );
    if (!human) return json({ ok: false, reason: "captcha" }, 403);
  }

  let id: string | null = null;
  try {
    // Si la persona vuelve a enviar el formulario, se actualiza su registro pendiente.
    // Un registro pagado, becado, rechazado o reembolsado nunca se sobrescribe desde la web.
    const rows = await sql`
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
      returning id
    `;
    id = rows[0] ? String(rows[0].id) : null;
  } catch (error) {
    // Sin datos personales en los registros del servidor.
    console.error("inscripciones: error al guardar", (error as { code?: string })?.code ?? "desconocido");
    return json({ ok: false, reason: "error" }, 500);
  }

  const syncLater = () => {
    if (id && airtableEnabled(env)) defer(syncInscription(sql, env, id, fetchFn));
  };

  if (!paymentsEnabled(env)) {
    syncLater();
    // Misma respuesta si el correo ya existía: no revelamos quién está inscrito.
    return json({ ok: true });
  }
  // Ese correo ya tiene un registro que no admite un nuevo cobro desde la web.
  if (!id) return json({ ok: false, reason: "contact" }, 409);

  try {
    const [slot] = await sql`
      select o_precio_tipo, o_monto::float8 as o_monto
      from reservar_cupo(${id}, ${EARLY_BIRD_SLOTS}, ${RESERVATION_MINUTES}, ${getPriceTier(now).pen},
        ${getPriceTier(now).pen}, ${CURRENCY})`;
    if (!slot) return json({ ok: false, reason: "contact" }, 409);
    // Prueba con pago real: importe reducido y sin ocupar un cupo early bird.
    if (isTestEmail(env, data.correo)) {
      slot.o_precio_tipo = "regular";
      slot.o_monto = TEST_PRICE;
      await sql`update inscripciones set precio_tipo = 'regular', monto = ${TEST_PRICE} where id = ${id}`;
    }

    const order = await createOrder(
      env.MP_ACCESS_TOKEN!,
      {
        inscripcionId: id,
        nombre: data.nombre,
        apellidos: data.apellidos,
        correo: data.correo,
        celular: data.celular,
        dni: data.dni,
        deviceId: data.deviceId,
        precioTipo: slot.o_precio_tipo,
        monto: Number(slot.o_monto),
        expiresInMinutes: RESERVATION_MINUTES,
        siteOrigin: new URL(request.url).origin,
      },
      fetchFn,
    );
    // La columna se llama mp_preference_id por historia: ahora guarda el ID de la orden de Mercado Pago.
    await sql`update inscripciones set mp_preference_id = ${order.id}, actualizado_en = now() where id = ${id}`;
    syncLater();
    return json({ ok: true, checkoutUrl: order.checkoutUrl });
  } catch (error) {
    console.error("inscripciones: no se pudo crear el cobro", id, (error as Error).message.slice(0, 120));
    // Sin cobro creado, el cupo apartado se libera de inmediato.
    await sql`update inscripciones set reserva_vence_en = null where id = ${id} and estado = 'pendiente'`.catch(() => {});
    syncLater();
    return json({ ok: false, reason: "payment_error" }, 502);
  }
};
