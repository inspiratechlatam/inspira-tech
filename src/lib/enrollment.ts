/**
 * Envío del formulario de inscripción a la API propia (worker/inscripciones.ts).
 * Hoy guarda los datos como "pendiente". En la fase de pago la API devolverá además
 * `checkoutUrl` (Mercado Pago, Checkout Pro).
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
};

export type EnrollmentResult =
  | { ok: true; checkoutUrl?: string }
  | { ok: false; reason: "not_configured" | "closed" | "error" };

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
    if (result.reason === "not_configured" || result.reason === "closed") return { ok: false, reason: result.reason };
    return { ok: false, reason: "error" };
  } catch {
    return { ok: false, reason: "error" };
  }
};
