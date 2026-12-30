type Fields = Record<string, unknown>;

export const logEvent = (evento: string, campos: Fields = {}) => console.log(JSON.stringify({ evento, ...campos }));
export const logError = (evento: string, campos: Fields = {}) => console.error(JSON.stringify({ evento, ...campos }));

export const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 250);

const PRIVATE_KEYS = new Set([
  "authorization",
  "first_name",
  "last_name",
  "name",
  "surname",
  "number",
  "token",
  "client_token",
  "nombre",
  "apellidos",
  "celular",
]);

const hidden = (value: unknown) => `[oculto, ${String(value).length} caracteres]`;
const maskEmails = (text: string) => text.replace(/([^\s@"])[^\s@"]*@([^\s@"]+)/g, "$1***@$2");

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

export const redactError = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(redact(value) ?? null, (_key, item) => (typeof item === "string" ? item.replace(/\d{8,}/g, "[número]") : item)));
