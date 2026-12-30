/**
 * Device ID de Mercado Pago: identifica el dispositivo de quien paga y ayuda a que su antifraude
 * no rechace pagos legítimos. Es opcional: si no se consigue, la inscripción sigue igual.
 *
 * El script no lo tiene listo al cargar: lo pide a Mercado Pago y lo entrega unos 3,5 segundos después.
 * Por eso se pide al abrir la página, mientras la persona llena el formulario.
 */
const SCRIPT = "https://www.mercadopago.com/v2/security.js";
/** Variable donde el script deja el valor (atributo "output"): al asignarla, nos enteramos al instante. */
const OUTPUT = "inspiraDeviceId";
/** Desde que abre la página. Si en este tiempo no llegó, suele estar bloqueado y ya no se espera. */
const GIVE_UP_MS = 8_000;

let deviceId: string | undefined;
let ready: Promise<void> | undefined;

/** Empieza a pedir el Device ID. Se puede llamar más de una vez. */
export const loadDeviceId = () => {
  ready ??= new Promise<void>((resolve) => {
    Object.defineProperty(window, OUTPUT, {
      configurable: true,
      get: () => deviceId,
      set: (value: unknown) => {
        if (typeof value === "string" && value) deviceId = value;
        resolve();
      },
    });
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.setAttribute("view", "checkout");
    script.setAttribute("output", OUTPUT);
    script.onerror = () => resolve(); // sin conexión o bloqueado por el navegador
    document.head.appendChild(script);
    setTimeout(resolve, GIVE_UP_MS);
  });
};

/** Espera a que el Device ID esté listo. Devuelve undefined si no se pudo conseguir. */
export const getDeviceId = async (): Promise<string | undefined> => {
  await ready;
  return deviceId;
};
