/**
 * Device ID de Mercado Pago: identifica el dispositivo de quien paga y ayuda a que su antifraude
 * no rechace pagos legítimos. Es opcional: si el script no carga, la inscripción sigue igual.
 */
const SCRIPT = "https://www.mercadopago.com/v2/security.js";

export const loadDeviceId = () => {
  if (document.querySelector(`script[src="${SCRIPT}"]`)) return;
  const script = document.createElement("script");
  script.src = SCRIPT;
  script.async = true;
  script.setAttribute("view", "checkout");
  document.head.appendChild(script);
};

/** El script de Mercado Pago deja el valor en esta variable global. */
export const getDeviceId = (): string | undefined => {
  const id = (window as { MP_DEVICE_SESSION_ID?: unknown }).MP_DEVICE_SESSION_ID;
  return typeof id === "string" && id ? id : undefined;
};
