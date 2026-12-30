export const COUNTRIES = ["Perú", "Argentina", "Bolivia", "Brasil", "Chile", "Colombia", "Ecuador", "México", "Otro"] as const;

export const MOTIVES = [
  "Mejorar mis habilidades digitales",
  "Construir un proyecto propio",
  "Potenciar mi perfil profesional",
  "Conectar con una comunidad",
  "Dar el salto al mundo tech",
  "Otro",
] as const;

export const SOURCES = [
  "Instagram de Inspira Tech",
  "LinkedIn de Inspira Tech",
  "Un amigo o conocido me lo recomendó",
  "Grupo de WhatsApp",
  "Google",
  "Charla o conferencia",
  "Otro",
] as const;

export const ageFrom = (iso: string, today: Date = new Date()) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return NaN;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return NaN;
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age -= 1;
  return age;
};
