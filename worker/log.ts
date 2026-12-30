/**
 * Registros del servidor (Cloudflare > Workers > inspira-tech > Observability).
 * Se imprime JSON: Cloudflare lo guarda como una sola fila y permite filtrar por cada campo,
 * p. ej. inscripcion = "33" para ver el recorrido de una persona. Va como texto porque, al imprimir un
 * objeto, la terminal local resume lo anidado como [Object].
 *
 * Los datos personales y los tokens nunca se imprimen: pasar antes por `redact` todo lo que venga
 * del formulario o de Mercado Pago. El DNI, además, se promete en el formulario que no se guarda.
 * Única excepción: los correos de prueba (TEST_EMAIL), que son del propio equipo.
 */
type Fields = Record<string, unknown>;

export const logEvent = (evento: string, campos: Fields = {}) => console.log(JSON.stringify({ evento, ...campos }));
export const logError = (evento: string, campos: Fields = {}) => console.error(JSON.stringify({ evento, ...campos }));

/** Mensaje de un error, recortado para no llenar los registros. */
export const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 250);

const PRIVATE_KEYS = new Set([
  "authorization",
  "first_name",
  "last_name",
  "name",
  "surname",
  "number", // DNI y teléfono
  "token",
  "client_token",
  "nombre",
  "apellidos",
  "celular",
]);

const hidden = (value: unknown) => `[oculto, ${String(value).length} caracteres]`;
const maskEmails = (text: string) => text.replace(/([^\s@"])[^\s@"]*@([^\s@"]+)/g, "$1***@$2");

/** Copia un objeto ocultando los datos personales: se ve qué campos van y su largo, no su valor. */
export const redact = (value: unknown): unknown => {
  if (typeof value === "string") return maskEmails(value);
  if (Array.isArray(value)) return value.map(redact);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      PRIVATE_KEYS.has(key.toLowerCase()) && item !== null && typeof item !== "object" ? hidden(item) : redact(item),
    ]),
  );
};

/** Como `redact`, para respuestas de error: su texto libre podría repetir un DNI o un teléfono. */
export const redactError = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(redact(value) ?? null, (_key, item) => (typeof item === "string" ? item.replace(/\d{8,}/g, "[número]") : item)));
