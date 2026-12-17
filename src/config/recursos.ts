/**
 * Recursos gratuitos de /recursos. Cada recurso es una tarjeta: al tocar "Ver recurso" se piden
 * nombre, correo y celular, y al enviarlos el contenido se muestra en la misma página.
 */
import { portafolioProyectos } from "./recursoPortafolio";
import { appsQuePagas } from "./recursoApps";

/** Bloques de contenido. En los textos, **así** se muestra en negrita. */
export type Block =
  | { t: "h2"; text: string }
  | { t: "h3"; text: string }
  | { t: "p"; text: string }
  /** Ilustración de cómo se vería el producto. */
  | { t: "mockup"; kind: "crm" | "boletas" | "apuntes" | "becas" | "pedidos"; caption: string; image?: string }
  | { t: "project"; n: number; title: string; solves: string }
  | { t: "callout"; text: string; tone?: "tip" | "warn" | "evidence" | "turno" }
  /** Diagrama de flujo en texto. */
  | { t: "diagram"; text: string }
  | { t: "table"; head: string[]; rows: string[][] }
  /** Aviso de venta del programa. "full" muestra también los datos del programa. */
  | { t: "promo"; title: string; text: string; cta: { label: string; href: string }; full?: boolean }
  | { t: "list"; items: string[]; ordered?: boolean; cards?: boolean }
  | { t: "prompt"; title: string; text: string }
  | { t: "specs"; rows: [string, string][] }
  /** Botón-enlace externo (ej. el repo de GitHub). */
  | { t: "link"; label: string; href: string };

export type Recurso = {
  /** Sin espacios ni mayúsculas. Se guarda con cada persona para saber qué recurso pidió. */
  id: string;
  /** Emoji del ícono de la tarjeta. */
  emoji: string;
  /** Etiqueta de categoría de la tarjeta, ej. "Portafolio". */
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  /** Qué va a ver al desbloquearlo, en frases cortas. */
  includes: string[];
  /** Ej.: "Guía · 5 proyectos". */
  format: string;
  content: Block[];
};

export const recursos: Recurso[] = [portafolioProyectos, appsQuePagas];

/** Códigos de país para el celular. */
export const DIAL_CODES = [
  { code: "+51", label: "Perú +51" },
  { code: "+54", label: "Argentina +54" },
  { code: "+591", label: "Bolivia +591" },
  { code: "+55", label: "Brasil +55" },
  { code: "+56", label: "Chile +56" },
  { code: "+57", label: "Colombia +57" },
  { code: "+593", label: "Ecuador +593" },
  { code: "+52", label: "México +52" },
  { code: "+1", label: "EE. UU. / Canadá +1" },
  { code: "+34", label: "España +34" },
] as const;

/**
 * Reto viral: sección ya construida en la página, pero oculta hasta que se cambie a true.
 */
export const RETO_VIRAL_VISIBLE = false;

export const retoViral = {
  tag: "Reto Inspira",
  title: "Pendiente: nombre del reto",
  subtitle: "Pendiente: descripción corta del reto.",
  steps: [
    { title: "Paso 1", text: "Pendiente." },
    { title: "Paso 2", text: "Pendiente." },
    { title: "Paso 3", text: "Pendiente." },
  ],
  cta: "Quiero participar",
  /** Enlace de participación (formulario, comunidad, etc.). */
  url: "",
};
