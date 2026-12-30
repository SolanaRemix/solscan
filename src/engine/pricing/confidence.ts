import type { PriceLevel } from "../types.ts";

export type { PriceLevel };

const THIN = 10_000;
const DEEP = 250_000;

export function classifyPrice(input: {
  jupiterUsd: number | null;
  jupiterFresh: boolean;
  otherUsd: number | null;
  otherName?: string;
  liquidityUsd: number | null;
}): { level: PriceLevel; reason: string } {
  if (input.jupiterUsd == null || !Number.isFinite(input.jupiterUsd) || input.jupiterUsd <= 0) {
    return { level: "UNPRICED", reason: "No usable Jupiter price was returned for this mint." };
  }
  if (!input.jupiterFresh) {
    return { level: "STALE", reason: "The Jupiter quote is older than the freshness window." };
  }
  const other = input.otherUsd;
  const otherName = input.otherName ?? "the second source";
  const liquidity = input.liquidityUsd;
  if (other != null && Number.isFinite(other) && other > 0) {
    const gap = Math.abs(input.jupiterUsd - other) / Math.max(input.jupiterUsd, other);
    if (gap > 0.08) {
      return { level: "PRICE DISPUTED", reason: `Jupiter and ${otherName} differ by ${Math.round(gap * 100)}%. Neither price is used as confirmed wealth.` };
    }
    if (liquidity != null && liquidity < THIN) {
      return { level: "LOW LIQUIDITY", reason: `Prices are close, but reported liquidity is under $${THIN.toLocaleString()}. The quote is not treated as reliable.` };
    }
    if (gap <= 0.02 && (liquidity ?? 0) >= DEEP) {
      return { level: "VERIFIED", reason: `Jupiter and ${otherName} agree, with at least $250k reported liquidity.` };
    }
    if (gap <= 0.05 && (liquidity ?? 0) >= THIN) {
      return { level: "CROSS-CHECKED", reason: `Jupiter and ${otherName} agree within 5%, with reported liquidity of at least $10k.` };
    }
    if (liquidity == null) {
      return { level: "LOW CONFIDENCE", reason: "Two prices are close, but liquidity was not reported, so this is not confirmed wealth." };
    }
    return { level: "LOW CONFIDENCE", reason: `Prices differ by ${Math.round(gap * 100)}%. This is not confirmed wealth.` };
  }
  if (liquidity != null && liquidity < THIN) {
    return { level: "LOW LIQUIDITY", reason: "Only Jupiter priced this mint, and reported liquidity is under $10k." };
  }
  return { level: "SINGLE SOURCE", reason: "Only Jupiter priced this mint. A single quote is an estimate, not confirmed wealth." };
}