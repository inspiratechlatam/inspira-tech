import { getUtm } from "@/lib/analytics";

export type EnrollmentData = {
  nombre: string;
  apellidos: string;
  correo: string;
  celular: string;
  pais: string;
  fechaNacimiento: string;
  motivos: string[];
  fuente: string;
  mayorEdad: boolean;
  acepto: boolean;
  website: string;
  turnstileToken: string;
  dni?: string;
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
