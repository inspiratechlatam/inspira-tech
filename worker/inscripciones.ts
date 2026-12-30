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
import { errorText, logError, logEvent, redact } from "./log";
import { createOrder, type BuyerHistory, type Fetch } from "./mercadopago";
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

/** Responde que no se pudo continuar y deja registrado el motivo. */
const reject = (reason: string, status: number, { fields, inscripcion }: { fields?: string[]; inscripcion?: string } = {}) => {
  logEvent("formulario_rechazado", { motivo: reason, http: status, campos: fields, inscripcion });
  return json({ ok: false, reason, ...(fields ? { fields } : {}) }, status);
};

/** El Device ID tal como llegó del navegador, aunque su formato no sirva y no se envíe a Mercado Pago. */
const receivedDeviceId = (body: unknown) => {
  const value = (body as { deviceId?: unknown }).deviceId;
  return typeof value === "string" && value ? value.slice(0, 1000) : null;
};

/** Primera inscripción y compras anteriores de ese correo, en cualquier cohorte. Nunca impide el cobro. */
const buyerHistory = async (sql: Sql, id: string, correo: string): Promise<BuyerHistory | undefined> => {
  try {
    const [row] = await sql`
      select min(creado_en) as registrado, bool_or(pagado_en is not null) as ya_compro
      from inscripciones where correo = ${correo}`;
    return { registeredAt: new Date(row.registrado).toISOString(), isFirstPurchase: !row.ya_compro };
  } catch (error) {
    logError("historial_no_disponible", { inscripcion: id, error: errorText(error) });
    return undefined;
  }
};

export const handleEnrollment = async (request: Request, sql: Sql | null, options: Options = {}) => {
  const { env = {}, now = new Date(), defer = () => {}, fetchFn = fetch } = options;

  if (request.method !== "POST") return reject("method_not_allowed", 405);

  // Solo se aceptan envíos hechos desde la propia web.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return reject("forbidden", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reject("invalid", 415);
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return reject("invalid", 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reject("invalid", 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return reject("invalid", 400, { fields: parsed.error.issues.map((i) => i.path.join(".")) });
  }
  const data = parsed.data;

  const age = ageFrom(data.fechaNacimiento, nowInPeru(now));
  if (Number.isNaN(age) || age < program.minAge || age > 100) {
    return reject("invalid", 400, { fields: ["fechaNacimiento"] });
  }

  if (data.website) {
    logEvent("formulario_rechazado", { motivo: "campo_trampa", http: 200 });
    return json({ ok: true });
  }
  if (getEnrollmentPhase(now) === "closed") return reject("closed", 409);
  if (!sql) return reject("not_configured", 503);

  if (env.TURNSTILE_SECRET_KEY) {
    const human = await verifyTurnstile(
      env.TURNSTILE_SECRET_KEY,
      data.turnstileToken ?? "",
      request.headers.get("cf-connecting-ip"),
      fetchFn,
    );
    if (!human) return reject("captcha", 403);
  }

  let id: string | null = null;
  let rows: { id: unknown; nueva?: boolean }[] = [];
  try {
    // Si la persona vuelve a enviar el formulario, se actualiza su registro pendiente.
    // Un registro pagado, becado, rechazado o reembolsado nunca se sobrescribe desde la web.
    rows = await sql`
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
      returning id, creado_en = actualizado_en as nueva
    `;
    id = rows[0] ? String(rows[0].id) : null;
  } catch (error) {
    // Sin datos personales en los registros del servidor.
    logError("inscripcion_no_guardada", { codigo: (error as { code?: string })?.code ?? "desconocido" });
    return json({ ok: false, reason: "error" }, 500);
  }

  // Sin id: ese correo ya tiene un registro que la web no puede modificar (pagado, becado, etc.).
  const isTest = isTestEmail(env, data.correo);
  if (id) {
    logEvent("inscripcion_guardada", {
      inscripcion: id,
      nueva: rows[0].nueva,
      cohorte: program.cohort,
      prueba: isTest,
      correo: isTest ? data.correo : redact(data.correo),
      pais: data.pais,
      fuente: data.fuente,
      motivos: data.motivos,
      utm: redact(data.utm),
      dni_recibido: Boolean(data.dni),
      device_id: receivedDeviceId(body),
      navegador: request.headers.get("user-agent")?.slice(0, 300),
    });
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
  if (!id) return reject("contact", 409);

  try {
    const [slot] = await sql`
      select o_precio_tipo, o_monto::float8 as o_monto
      from reservar_cupo(${id}, ${EARLY_BIRD_SLOTS}, ${RESERVATION_MINUTES}, ${getPriceTier(now).pen},
        ${getPriceTier(now).pen}, ${CURRENCY})`;
    if (!slot) return reject("contact", 409, { inscripcion: id });
    // Prueba con pago real: importe reducido y sin ocupar un cupo early bird.
    if (isTest) {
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
        isTest,
        history: await buyerHistory(sql, id, data.correo),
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
    logError("cobro_no_iniciado", { inscripcion: id, error: errorText(error) });
    // Sin cobro creado, el cupo apartado se libera de inmediato.
    await sql`update inscripciones set reserva_vence_en = null where id = ${id} and estado = 'pendiente'`.catch(() => {});
    syncLater();
    return json({ ok: false, reason: "payment_error" }, 502);
  }
};
