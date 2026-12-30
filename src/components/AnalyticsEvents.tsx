import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { track } from "@/lib/analytics";
import { warnError } from "@/lib/utils";

const AnalyticsEvents = () => {
  const location = useLocation();

  useEffect(() => {
    track("Page Viewed", { path: location.pathname, title: document.title });
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest?.("a");
      if (!link || link.hasAttribute("data-cta")) return;
      try {
        const url = new URL(link.href, window.location.href);
        if (url.origin === window.location.origin || !/^https?:$/.test(url.protocol)) return;
        track("Outbound Link Clicked", { host: url.host, url: url.origin + url.pathname, page: window.location.pathname });
      } catch (error) {
        warnError("No se pudo medir el clic en un enlace externo", error);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting && id && !seen.has(id)) {
            seen.add(id);
            track("Section Viewed", { section: id, page: window.location.pathname });
          }
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll("section[id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  return null;
};

export default AnalyticsEvents;
