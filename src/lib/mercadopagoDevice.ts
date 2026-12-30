const SCRIPT = "https://www.mercadopago.com/v2/security.js";
const OUTPUT = "inspiraDeviceId";
const GIVE_UP_MS = 8_000;

let deviceId: string | undefined;
let ready: Promise<void> | undefined;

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
    script.onerror = () => resolve();
    document.head.appendChild(script);
    setTimeout(resolve, GIVE_UP_MS);
  });
};

export const getDeviceId = async (): Promise<string | undefined> => {
  await ready;
  return deviceId;
};
