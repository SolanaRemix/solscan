import type { AssetRecord } from "../types.ts";

export type WealthSplit = {
  tokenUsd: number | null;
  confirmedUsd: number;
  estimatedUsd: number;
  verifiedCount: number;
  crossCount: number;
  lowCount: number;
  nftQuotedUsd: number;
  nftCount: number;
  unpriced: number;
  change24hUsd: number | null;
  change24hPct: number | null;
  changeReliable: boolean;
};

function roundUsd(value: number) {
  return Math.round(value * 100) / 100;
}

/** Separate cross-checked token wealth from single-source estimates and NFT quotes. */
export function splitWealth(assets: AssetRecord[]): WealthSplit {
  let confirmed = 0;
  let estimated = 0;
  let verifiedCount = 0;
  let crossCount = 0;
  let lowCount = 0;
  let nftQuoted = 0;
  let nftCount = 0;
  let unpriced = 0;
  let anyToken = false;
  let covered = 0;
  let delta = 0;

  for (const asset of assets) {
    const usd = asset.valueUsd;
    if (usd == null || !Number.isFinite(usd)) {
      unpriced += 1;
      continue;
    }
    if (asset.kind === "nft") {
      nftQuoted += usd;
      nftCount += 1;
      continue;
    }
    anyToken = true;
    const level = asset.priceCheck?.level;
    if (level === "VERIFIED") {
      confirmed += usd;
      verifiedCount += 1;
    } else if (level === "CROSS-CHECKED") {
      confirmed += usd;
      crossCount += 1;
    } else {
      estimated += usd;
      lowCount += 1;
    }
    if (asset.price.change24h != null && asset.price.freshness === "live") {
      const change = asset.price.change24h;
      const denom = 1 + change / 100;
      if (Number.isFinite(denom) && denom !== 0) {
        covered += usd;
        delta += usd * (change / 100 / denom);
      }
    }
  }

  const tokenBook = confirmed + estimated;
  const changeReliable = tokenBook > 0 && covered / tokenBook >= 0.8;
  const change24hUsd = changeReliable ? roundUsd(delta) : null;
  const prior = tokenBook - delta;
  const change24hPct = changeReliable && prior !== 0 ? Math.round((delta / prior) * 1000) / 10 : null;

  return {
    tokenUsd: anyToken ? roundUsd(tokenBook) : null,
    confirmedUsd: roundUsd(confirmed),
    estimatedUsd: roundUsd(estimated),
    verifiedCount,
    crossCount,
    lowCount,
    nftQuotedUsd: roundUsd(nftQuoted),
    nftCount,
    unpriced,
    change24hUsd,
    change24hPct,
    changeReliable,
  };
}
