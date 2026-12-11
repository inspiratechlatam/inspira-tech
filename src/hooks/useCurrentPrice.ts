import { program } from "@/config/program";

export type CurrentPrice = { tier: "regular"; price: number; usd: number };

/** Precio único del programa (sin early bird). */
export const useCurrentPrice = (): CurrentPrice => ({ tier: "regular", price: program.price.pen, usd: program.price.usd });
