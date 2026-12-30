export const LEGACY_FORM_URL =
  "https://airtable.com/appIstsPUGT3hQ9if/pagQkRRhjbR53LTJF/form";

export const CONTACT_EMAIL = "carmen@inspiratech.lat";

export const USE_NEW_ENROLLMENT_FORM = false;

export const TURNSTILE_SITE_KEY = "";

export const program = {
  name: "No-code Builders desde 0",
  cohort: "Cohorte 6",
  minAge: 18,
  sessions: 8,
  refund: { requestDaysAfterPayment: 7, reviewBusinessDays: 10 },
  firstClassDate: "2027-02-06",
  paymentsOpenAt: "2026-11-23T00:00:00-05:00",
  paymentsCloseAt: "2027-02-03T23:59:59-05:00",
  priceTiers: [
    { name: "Precio de lanzamiento", endsAt: "2026-12-31T23:59:59-05:00", changeLabel: "1 de enero", pen: 315, usd: 90 },
    { name: "Inscripción", endsAt: "2027-01-17T23:59:59-05:00", changeLabel: "18 de enero", pen: 380, usd: 110 },
    { name: "Últimos cupos", endsAt: "2027-02-03T23:59:59-05:00", changeLabel: "", pen: 450, usd: 130 },
  ],
  nextCohortLabel: "abril (por confirmar)",
} as const;

const tierIndex = (now: Date) => {
  const i = program.priceTiers.findIndex((t) => now <= new Date(t.endsAt));
  return i === -1 ? program.priceTiers.length - 1 : i;
};

export const getPriceTier = (now: Date = new Date()) => program.priceTiers[tierIndex(now)];
export const getNextPriceTier = (now: Date = new Date()) => program.priceTiers[tierIndex(now) + 1] ?? null;

export const priceScheduleLabel = () => {
  const [a, b, c] = program.priceTiers.map((t) => `S/${t.pen} en Perú o US$${t.usd} desde otros países`);
  return `${a} hasta el 31 de diciembre; ${b} del 1 al 17 de enero; y ${c} del 18 de enero al 3 de febrero`;
};

export type EnrollmentPhase = "pre" | "open" | "closed";

export const getEnrollmentPhase = (now: Date = new Date()): EnrollmentPhase => {
  if (now < new Date(program.paymentsOpenAt)) return "pre";
  if (now > new Date(program.paymentsCloseAt)) return "closed";
  return "open";
};

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre",
];

const parseLocalDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

export const formatDate = (date: Date) =>
  `${DAYS[date.getDay()]} ${date.getDate()} de ${MONTHS[date.getMonth()]}`;

const formatPeruDate = (isoWithOffset: string) => {
  const parts = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).formatToParts(new Date(isoWithOffset));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = get("weekday");
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${get("day")} de ${get("month")}`;
};

export const firstClassLabel = () => formatDate(parseLocalDate(program.firstClassDate));
export const paymentsOpenLabel = () => formatPeruDate(program.paymentsOpenAt);
export const paymentsCloseLabel = () => formatPeruDate(program.paymentsCloseAt);

export const sessionDates = (): string[] => {
  const start = parseLocalDate(program.firstClassDate);
  return Array.from({ length: program.sessions }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i * 7);
    return formatDate(d);
  });
};

export type EnrollCta = {
  label: string;
  shortLabel: string;
  href: string;
  external: boolean;
};

export const getEnrollCta = (phase: EnrollmentPhase = getEnrollmentPhase()): EnrollCta => {
  if (!USE_NEW_ENROLLMENT_FORM) {
    return {
      label: "Reserva tu cupo",
      shortLabel: "Reserva tu cupo",
      href: LEGACY_FORM_URL,
      external: true,
    };
  }
  if (phase === "pre") {
    return {
      label: "Avísame cuando abran las inscripciones",
      shortLabel: "Avísame",
      href: LEGACY_FORM_URL,
      external: true,
    };
  }
  if (phase === "closed") {
    return {
      label: "Quiero la próxima cohorte",
      shortLabel: "Próxima cohorte",
      href: LEGACY_FORM_URL,
      external: true,
    };
  }
  if (USE_NEW_ENROLLMENT_FORM) {
    return { label: "Reserva tu cupo", shortLabel: "Reserva tu cupo", href: "/inscripcion", external: false };
  }
  return {
    label: "Aplica al Programa No-code Builders",
    shortLabel: "Únete",
    href: LEGACY_FORM_URL,
    external: true,
  };
};

export const whatsapp = {
  number: "",
  message: "Hola, quiero más información del programa No-code Builders de Inspira Tech.",
};
