import type { AssetRecord, PortfolioReport } from "../types.ts";

export type QuantumGauge = {
  id: "health" | "token" | "liquidity" | "exposure" | "hygiene";
  label: string;
  value: number | null;
  category: string;
  confidence: number;
  factors: string[];
};

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function categoryOf(value: number | null) {
  if (value == null) return "Unknown";
  if (value >= 90) return "Low detected risk";
  if (value >= 75) return "Moderate";
  if (value >= 50) return "Elevated";
  if (value >= 25) return "High";
  return "Critical";
}

function weighted(assets: AssetRecord[], pick: (asset: AssetRecord) => number | null): { value: number | null; covered: number; weight: number } {
  let covered = 0;
  let weight = 0;
  let acc = 0;
  for (const asset of assets) {
    const dollars = asset.valueUsd ?? 0;
    const score = pick(asset);
    if (dollars <= 0 || score == null) continue;
    covered += dollars;
    weight += dollars;
    acc += dollars * score;
  }
  const total = assets.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
  if (weight <= 0 || total <= 0) return { value: null, covered: 0, weight: total };
  return { value: acc / weight, covered: covered / total, weight: total };
}

export function quantumGauges(report: PortfolioReport): QuantumGauge[] {
  const assets = report.assets;
  const updated = report.checkedAt;
  void updated;
  const health = report.portfolioScore;
  const token = weighted(assets, (asset) => (asset.kind === "native" ? null : asset.score.value));
  const liquidity = weighted(assets, (asset) => {
    const row = asset.score.breakdown.find((item) => item.id === "liquidity");
    return row?.status === "scored" ? row.score : null;
  });
  const priced = assets.filter((asset) => (asset.valueUsd ?? 0) > 0);
  const pricedUsd = priced.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
  const top = priced.reduce<AssetRecord | null>((best, asset) => ((asset.valueUsd ?? 0) > (best?.valueUsd ?? 0) ? asset : best), null);
  const share = top && pricedUsd > 0 ? (top.valueUsd ?? 0) / pricedUsd : null;
  const denied = report.wallet.maliciousExposure.startsWith("This wallet matches");
  const exposureValue = denied ? 8 : share == null ? null : clamp(100 - Math.max(0, share - 0.45) * 120);
  const empty = report.hiddenZeroAccounts;
  const hygieneValue = report.ok ? clamp(100 - Math.min(55, empty * 5)) : null;

  return [
    {
      id: "health",
      label: "Portfolio health",
      value: health.value,
      category: health.value == null ? "Unknown" : health.classification,
      confidence: health.confidence,
      factors: health.notes.slice(0, 2),
    },
    {
      id: "token",
      label: "Token security",
      value: token.value == null || token.covered < 0.5 ? null : clamp(token.value),
      category: token.value == null || token.covered < 0.5 ? "Unknown" : categoryOf(clamp(token.value)),
      confidence: token.covered < 0.5 ? Math.round(token.covered * 40) / 100 : Math.min(0.8, token.covered),
      factors: [
        token.value == null
          ? "No priced token scores were available."
          : `${Math.round(token.covered * 100)}% of priced value has a token score. Unpriced assets are excluded and are not safe.`,
      ],
    },
    {
      id: "liquidity",
      label: "Market liquidity",
      value: liquidity.value == null || liquidity.covered < 0.5 ? null : clamp(liquidity.value),
      category: liquidity.value == null || liquidity.covered < 0.5 ? "Unknown" : categoryOf(clamp(liquidity.value)),
      confidence: Math.round(Math.min(0.7, liquidity.covered) * 100) / 100,
      factors: [
        liquidity.covered < 0.5
          ? "Liquidity evidence covers under half of priced value, so this gauge stays unknown."
          : "Weighted from the liquidity category already scored on each asset. One venue is not the whole market.",
      ],
    },
    {
      id: "exposure",
      label: "Wallet exposure",
      value: exposureValue,
      category: denied ? "Critical" : exposureValue == null ? "Unknown" : categoryOf(exposureValue),
      confidence: denied ? 0.9 : share == null ? 0.15 : 0.35,
      factors: [
        report.wallet.maliciousExposure,
        share != null && top ? `${top.symbol} is ${Math.round(share * 100)}% of priced value.` : report.wallet.concentration,
      ],
    },
    {
      id: "hygiene",
      label: "Account hygiene",
      value: hygieneValue,
      category: hygieneValue == null ? "Unknown" : empty === 0 ? "No empty accounts seen" : "Empty accounts to review",
      confidence: report.ok ? 0.5 : 0,
      factors: [
        report.ok
          ? `${empty} zero-balance token accounts were seen. Rent was not simulated on this screen.`
          : "The scan did not finish, so account hygiene is unknown.",
      ],
    },
  ];
}

export function nftStance(asset: AssetRecord): { label: string; reason: string } {
  if (asset.kind !== "nft") return { label: "Not an NFT", reason: "This row is not a supply-1 collectible." };
  if (asset.alerts.critical > 0) {
    return { label: "SPAM / PROMOTIONAL", reason: "A critical finding is attached. That is not a resale appraisal." };
  }
  if (asset.valueUsd == null) {
    return { label: "NO MEANINGFUL MARKET", reason: "No defensible price was returned. No dollar value was invented." };
  }
  return { label: "UNVERIFIED", reason: "A quote exists. This scan did not verify a completed sale or a collection floor." };
}

export function shouldApplyReport(expected: string, actual: string, cancelled: boolean) {
  return !cancelled && expected === actual;
}
