import { getPriceTier } from "@/config/program";

export type CurrentPrice = { tier: "regular"; price: number; usd: number };

export const useCurrentPrice = (): CurrentPrice => {
  const { pen, usd } = getPriceTier();
  return { tier: "regular", price: pen, usd };
};
