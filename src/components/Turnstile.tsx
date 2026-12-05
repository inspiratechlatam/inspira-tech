import React, { useEffect, useRef } from "react";

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Anti-spam de Cloudflare Turnstile. Cambia `resetKey` para pedir un token nuevo. */
const Turnstile = ({ siteKey, onToken, resetKey }: { siteKey: string; onToken: (t: string) => void; resetKey: number }) => {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let widget: string | undefined;
    let cancelled = false;
    const render = () => {
      const api = (window as any).turnstile;
      if (cancelled || !api || !box.current) return;
      widget = api.render(box.current, {
        sitekey: siteKey,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    };

    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    if ((window as any).turnstile) render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src = SCRIPT;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
    }

    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
      if (widget) (window as any).turnstile?.remove(widget);
      onToken("");
    };
  }, [siteKey, onToken, resetKey]);

  return <div ref={box} className="min-h-[65px]" />;
};

export default Turnstile;
