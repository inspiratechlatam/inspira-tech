/** Verifica el anti-spam de Cloudflare Turnstile (solo si está configurado). */
import { errorText, logError } from "./log";
import type { Fetch } from "./mercadopago";

export const verifyTurnstile = async (secret: string, token: string, ip: string | null, fetchFn: Fetch = fetch) => {
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const response = await fetchFn("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8_000),
    });
    return ((await response.json()) as { success?: boolean }).success === true;
  } catch (error) {
    // Falla del servicio, no de la persona: conviene distinguirlo de un captcha incorrecto.
    logError("captcha_sin_respuesta", { error: errorText(error) });
    return false;
  }
};
