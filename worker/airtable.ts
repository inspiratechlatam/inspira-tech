/**
 * Copia de las inscripciones a Airtable (vista de trabajo del equipo). Neon es la fuente de verdad.
 * Pendientes: toda persona que envía el formulario. Pagados: solo quien pagó.
 * Si Airtable falla, la tarea programada lo vuelve a intentar.
 */
import { AIRTABLE_TABLES } from "./config";
import { airtableEnabled, type Env, type Sql } from "./env";
import { errorText, logError, logEvent } from "./log";
import type { Fetch } from "./mercadopago";

const upsert = async (env: Partial<Env>, table: string, records: { fields: Record<string, unknown> }[], fetchFn: Fetch) => {
  const response = await fetchFn(`https://api.airtable.com/v0/${env.AIRTABLE_BASE_ID}/${encodeURIComponent(table)}`, {
    method: "PATCH",
    headers: { authorization: `Bearer ${env.AIRTABLE_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ performUpsert: { fieldsToMergeOn: ["ID"] }, typecast: true, records }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`airtable ${table}: HTTP ${response.status} ${await errorDetail(response)}`);
};

/** Motivo que da Airtable (p. ej. qué columna rechaza), sin correos ni teléfonos para no dejarlos en los registros. */
const errorDetail = async (response: Response) => {
  try {
    const { error } = (await response.json()) as { error?: string | { type?: string; message?: string } };
    const text = typeof error === "string" ? error : `${error?.type ?? ""} ${error?.message ?? ""}`;
    return text.replace(/\S+@\S+/g, "[correo]").replace(/\+?\d{6,}/g, "[número]");
  } catch {
    return "";
  }
};

const toFields = (r: any) => {
  const fields: Record<string, unknown> = {
    ID: String(r.id),
    Nombre: r.nombre,
    Apellidos: r.apellidos,
    Correo: r.correo,
    Celular: r.celular,
    País: r.pais,
    "Fecha de nacimiento": r.fecha_nacimiento,
    Motivos: (r.motivos ?? []).join(", "),
    Fuente: r.fuente,
    Cohorte: r.cohorte,
    Estado: r.estado,
    Tipo: r.tipo,
    Precio: r.precio_tipo === "early_bird" ? "Early bird" : r.precio_tipo === "regular" ? "Regular" : "",
    Monto: r.monto === null ? "" : String(r.monto),
    Moneda: r.moneda ?? "",
    "ID de pago": r.mp_payment_id ?? "",
    "Fecha de inscripción": r.creado,
    "Fecha de pago": r.pagado ?? "",
    Observación: r.observacion ?? "",
  };
  // Airtable rechaza texto vacío en campos de fecha o número: se omite.
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== ""));
};

export const syncInscription = async (sql: Sql, env: Partial<Env>, id: string, fetchFn: Fetch = fetch) => {
  if (!airtableEnabled(env)) return false;
  try {
    const [row] = await sql`
      select id, cohorte, nombre, apellidos, correo, celular, pais, fecha_nacimiento::text as fecha_nacimiento, motivos,
        fuente, estado, tipo, precio_tipo, monto::float8 as monto, moneda, mp_payment_id, observacion,
        to_char(creado_en at time zone 'America/Lima', 'YYYY-MM-DD HH24:MI') as creado,
        to_char(pagado_en at time zone 'America/Lima', 'YYYY-MM-DD HH24:MI') as pagado,
        actualizado_en::text as version
      from inscripciones where id = ${id}`;
    if (!row) return false;
    const fields = toFields(row);
    if (row.estado === "pendiente") {
      await upsert(env, AIRTABLE_TABLES.pending, [{ fields }], fetchFn);
    } else {
      await upsert(env, AIRTABLE_TABLES.paid, [{ fields }], fetchFn);
      await upsert(env, AIRTABLE_TABLES.pending, [{ fields }], fetchFn); // queda marcado como pagado
    }
    await sql`update inscripciones set airtable_sincronizado_en = now() where id = ${id} and actualizado_en::text = ${row.version}`;
    logEvent("airtable_copiado", { inscripcion: id, estado: row.estado });
    return true;
  } catch (error) {
    logError("airtable_fallido", { inscripcion: id, error: errorText(error) });
    return false;
  }
};

/** Reintenta lo que no se copió. Los pagados van primero. */
export const syncOutstanding = async (sql: Sql, env: Partial<Env>, limit = 20, fetchFn: Fetch = fetch) => {
  if (!airtableEnabled(env)) return 0;
  const rows = await sql`
    select id from inscripciones
    where airtable_sincronizado_en is null or airtable_sincronizado_en < actualizado_en
    order by (estado = 'pagado') desc, actualizado_en
    limit ${limit}`;
  let done = 0;
  for (const row of rows) if (await syncInscription(sql, env, String(row.id), fetchFn)) done += 1;
  return done;
};

/** Airtable admite 10 filas por petición. */
const LEADS_PER_REQUEST = 10;
/** Tope por ejecución: Cloudflare limita las llamadas salientes (50 en el plan gratis) y cada tanda usa 2. */
const LEADS_PER_RUN = 200;

/**
 * Copia a "Interesados" a todos los que pidieron un recurso gratis y aún no se copiaron.
 * Si una tanda falla, las anteriores quedan marcadas y el resto se reintenta después.
 */
export const syncLeads = async (sql: Sql, env: Partial<Env>, fetchFn: Fetch = fetch) => {
  if (!airtableEnabled(env)) return 0;
  let done = 0;
  try {
    const rows = await sql`
      select id, nombre, correo, celular, recurso, utm,
        to_char(creado_en at time zone 'America/Lima', 'YYYY-MM-DD HH24:MI') as creado
      from leads_recursos where airtable_sincronizado_en is null order by id limit ${LEADS_PER_RUN}`;
    for (let i = 0; i < rows.length; i += LEADS_PER_REQUEST) {
      const batch = rows.slice(i, i + LEADS_PER_REQUEST);
      const records = batch.map((r: any) => ({
        fields: Object.fromEntries(
          Object.entries({
            ID: String(r.id),
            Nombre: r.nombre,
            Correo: r.correo,
            Celular: r.celular,
            Recurso: r.recurso,
            "UTM source": r.utm?.utm_source,
            "UTM medium": r.utm?.utm_medium,
            "UTM campaign": r.utm?.utm_campaign,
            "Fecha de registro": r.creado,
          }).filter(([, value]) => value),
        ),
      }));
      await upsert(env, AIRTABLE_TABLES.leads, records, fetchFn);
      await sql`update leads_recursos set airtable_sincronizado_en = now() where id = any(${batch.map((r: any) => r.id)})`;
      done += batch.length;
    }
  } catch (error) {
    console.error("airtable: interesados pendientes de reintento", (error as Error).message.slice(0, 250));
  }
  return done;
};
