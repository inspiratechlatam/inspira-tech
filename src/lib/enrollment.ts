/**
 * Envío del formulario de inscripción a la API propia (worker/inscripciones.ts).
 * Si el pago está activado, la API devuelve `checkoutUrl` (Mercado Pago, Checkout Pro).
 */
import { getUtm } from "@/lib/analytics";

export type EnrollmentData = {
  nombre: string;
  apellidos: string;
  correo: string;
  /** Con código de país, solo dígitos y "+", ej. "+51987654321" */
  celular: string;
  pais: string;
  /** AAAA-MM-DD */
  fechaNacimiento: string;
  /** Motivos por los que quiere formar parte (opciones elegidas) */
  motivos: string[];
  fuente: string;
  mayorEdad: boolean;
  acepto: boolean;
  /** Campo trampa contra bots: siempre vacío para personas. */
  website: string;
  /** Token de Cloudflare Turnstile; vacío si la verificación no está activada. */
  turnstileToken: string;
  /** Solo Perú. Se envía a Mercado Pago y no se guarda. */
  dni?: string;
  /** Dispositivo de quien paga, para el antifraude de Mercado Pago. No se guarda. */
  deviceId?: string;
};

const KNOWN_REASONS = ["not_configured", "closed", "captcha", "contact", "payment_error"] as const;

export type FailureReason = (typeof KNOWN_REASONS)[number] | "error";

export type EnrollmentResult =
  | { ok: true; checkoutUrl?: string }
  | { ok: false; reason: FailureReason };

export const submitEnrollment = async (data: EnrollmentData): Promise<EnrollmentResult> => {
  try {
    const response = await fetch("/api/inscripciones", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...data, utm: getUtm() }),
      signal: AbortSignal.timeout?.(15000),
    });
    const result = await response.json();
    if (response.ok && result.ok === true) return { ok: true, checkoutUrl: result.checkoutUrl };
    if (KNOWN_REASONS.includes(result.reason)) return { ok: false, reason: result.reason };
    return { ok: false, reason: "error" };
  } catch {
    return { ok: false, reason: "error" };
  }
};
