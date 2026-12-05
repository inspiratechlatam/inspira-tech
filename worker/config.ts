/** Reglas del cobro. Solo las usa el servidor: no se muestran en la web. */
export const EARLY_BIRD_SLOTS = 40;
/** Tiempo que se aparta el precio mientras la persona paga. */
export const RESERVATION_MINUTES = 15;
export const CURRENCY = "PEN";
/** Medios en efectivo: tardan en aprobarse y complican el límite de cupos. */
export const EXCLUDED_PAYMENT_TYPES = ["ticket", "atm"];
export const AIRTABLE_TABLES = { paid: "Pagados", pending: "Pendientes" } as const;
