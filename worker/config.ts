/** Reglas del cobro. Solo las usa el servidor: no se muestran en la web. */
export const EARLY_BIRD_SLOTS = 40;
/** Tiempo que se aparta el precio mientras la persona paga. */
export const RESERVATION_MINUTES = 15;
export const CURRENCY = "PEN";
/** Importe de la prueba con pago real. Solo aplica al correo guardado en el secreto TEST_EMAIL. */
export const TEST_PRICE = 5;
/** Rellena en Mercado Pago el nombre y correo del formulario. Apagado mientras se descarta que bloquee el pago de prueba. */
export const SEND_PAYER_TO_MP: boolean = false;
/** Medios en efectivo: tardan en aprobarse y complican el límite de cupos. */
export const EXCLUDED_PAYMENT_TYPES = ["ticket", "atm"];
export const AIRTABLE_TABLES = { paid: "Pagados", pending: "Pendientes" } as const;
/** Remitente del correo de bienvenida. El dominio debe ser el mismo que está verificado en Resend. */
export const EMAIL_FROM = "Inspira Tech <hola@inspiratech.lat>";
