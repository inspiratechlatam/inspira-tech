/** Envío del formulario de recursos gratuitos a la API propia (worker/leads.ts). */
import { getUtm } from "@/lib/analytics";

export type LeadData = {
  nombre: string;
  correo: string;
  /** Con código de país, solo dígitos y "+", ej. "+51987654321" */
  celular: string;
  /** Identificador del recurso (ver src/config/recursos.ts). */
  recurso: string;
  acepto: boolean;
  /** Campo trampa contra bots: siempre vacío para personas. */
  website: string;
  turnstileToken: string;
};

export type LeadResult = { ok: true } | { ok: false; reason: "not_configured" | "captcha" | "error" };

export const submitLead = async (data: LeadData): Promise<LeadResult> => {
  try {
    const response = await fetch("/api/recursos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...data, utm: getUtm() }),
      signal: AbortSignal.timeout?.(15000),
    });
    const result = await response.json();
    if (response.ok && result.ok === true) return { ok: true };
    if (result.reason === "not_configured" || result.reason === "captcha") return { ok: false, reason: result.reason };
    return { ok: false, reason: "error" };
  } catch {
    return { ok: false, reason: "error" };
  }
};
