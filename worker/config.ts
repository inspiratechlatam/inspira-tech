/** Reglas del cobro. Solo las usa el servidor: no se muestran en la web. */
export const EARLY_BIRD_SLOTS = 40;
/** Tiempo que se aparta el precio mientras la persona paga. */
export const RESERVATION_MINUTES = 15;
export const CURRENCY = "PEN";
/** Importe de la prueba con pago real. Solo aplica al correo guardado en el secreto TEST_EMAIL. */
export const TEST_PRICE = 30;
/** Envía a Mercado Pago el nombre y correo del formulario: ayuda a que su antifraude apruebe el pago. */
export const SEND_PAYER_TO_MP: boolean = true;
/** Medios en efectivo: tardan en aprobarse y complican el límite de cupos. */
export const EXCLUDED_PAYMENT_TYPES = ["ticket", "atm"];
/** Texto que ve la persona en el resumen de su tarjeta; ayuda a reconocer el cobro y evita contracargos. */
export const STATEMENT_DESCRIPTOR = "INSPIRATECH";
export const AIRTABLE_TABLES = { paid: "Pagados", pending: "Pendientes", leads: "Interesados" } as const;
/** Remitente del correo de bienvenida. El dominio debe ser el mismo que está verificado en Resend. */
export const EMAIL_FROM = "Inspira Tech <hola@inspiratech.lat>";
