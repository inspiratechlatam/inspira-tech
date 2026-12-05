import { useEffect, useState } from "react";
import { program } from "@/config/program";

export type CurrentPrice = { tier: "early_bird" | "regular"; price: number };

const EARLY: CurrentPrice = { tier: "early_bird", price: program.earlyBird.price };

/** Precio vigente según el servidor. Si no responde, se muestra el early bird; el cobro lo decide siempre el servidor. */
export const useCurrentPrice = () => {
  const [current, setCurrent] = useState<CurrentPrice>(EARLY);

  useEffect(() => {
    let active = true;
    fetch("/api/precio")
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.ok && (data.tier === "early_bird" || data.tier === "regular")) {
          setCurrent({ tier: data.tier, price: Number(data.price) });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return current;
};
