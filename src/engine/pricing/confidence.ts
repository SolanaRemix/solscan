export type PriceLevel = "VERIFIED" | "CROSS-CHECKED" | "LOW CONFIDENCE" | "UNPRICED";

export function classifyPrice(input: {
  jupiterUsd: number | null;
  jupiterFresh: boolean;
  otherUsd: number | null;
  liquidityUsd: number | null;
}): { level: PriceLevel; reason: string } {
  if (input.jupiterUsd == null || !Number.isFinite(input.jupiterUsd)) {
    return { level: "UNPRICED", reason: "No Jupiter price was returned for this mint." };
  }
  if (!input.jupiterFresh) {
    return { level: "LOW CONFIDENCE", reason: "The Jupiter quote is not fresh. It is not marked live." };
  }
  const other = input.otherUsd;
  if (other != null && Number.isFinite(other) && other > 0) {
    const gap = Math.abs(input.jupiterUsd - other) / Math.max(input.jupiterUsd, other);
    if (gap > 0.08) {
      return { level: "LOW CONFIDENCE", reason: `Jupiter and DexScreener disagree by ${Math.round(gap * 100)}%.` };
    }
    if (gap <= 0.02 && (input.liquidityUsd ?? 0) >= 250_000) {
      return { level: "VERIFIED", reason: "Jupiter and the deepest DexScreener pool agree, with at least $250k liquidity." };
    }
    if (gap <= 0.05) {
      return { level: "CROSS-CHECKED", reason: "Jupiter and DexScreener agree within 5%. This is not a guarantee." };
    }
    return { level: "LOW CONFIDENCE", reason: `Independent prices differ by ${Math.round(gap * 100)}%.` };
  }
  if ((input.liquidityUsd ?? 0) > 0 && (input.liquidityUsd ?? 0) < 10_000) {
    return { level: "LOW CONFIDENCE", reason: "Only Jupiter priced this mint, and reported liquidity is under $10k." };
  }
  return { level: "LOW CONFIDENCE", reason: "Only Jupiter priced this mint. It was not cross-checked." };
}
