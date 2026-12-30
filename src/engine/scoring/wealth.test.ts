import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AssetRecord } from "../types.ts";
import { splitWealth } from "./wealth.ts";

function asset(partial: Partial<AssetRecord> & Pick<AssetRecord, "mint" | "kind" | "valueUsd">): AssetRecord {
  return {
    network: "solana-mainnet",
    program: "spl-token",
    balanceRaw: "1",
    decimals: 6,
    balanceUi: "1",
    accounts: 1,
    name: partial.mint,
    symbol: partial.mint,
    icon: null,
    recognized: true,
    chain: null,
    metadata: {
      status: "ok",
      source: "test",
      observedAt: "2026-12-30T00:00:00.000Z",
      name: partial.mint,
      symbol: partial.mint,
      icon: null,
      holderCount: null,
      topHoldersPct: null,
      liquidityUsd: null,
      devAddress: null,
      devBalancePct: null,
      devMints: null,
      verified: null,
      organicScore: null,
    },
    price: {
      usd: partial.valueUsd,
      change24h: null,
      source: "test",
      observedAt: "2026-12-30T00:00:00.000Z",
      blockId: null,
      freshness: partial.valueUsd == null ? "unpriced" : "live",
    },
    score: { value: 80, classification: "Moderate-low risk", confidence: 0.5, coverage: 1, breakdown: [] },
    findings: [],
    alerts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
    ...partial,
  };
}

describe("splitWealth", () => {
  it("keeps NFT quotes out of token wealth and does not call a single source verified", () => {
    const split = splitWealth([
      asset({
        mint: "verified",
        kind: "token",
        valueUsd: 80,
        priceCheck: { level: "VERIFIED", reason: "agreed", sources: ["Jupiter", "DexScreener"], observedAt: "2026-12-30T00:00:00.000Z" },
        price: { usd: 80, change24h: -10, source: "Jupiter", observedAt: "2026-12-30T00:00:00.000Z", blockId: 1, freshness: "live" },
      }),
      asset({
        mint: "lone",
        kind: "token",
        valueUsd: 20,
        price: { usd: 20, change24h: null, source: "Jupiter", observedAt: "2026-12-30T00:00:00.000Z", blockId: 1, freshness: "live" },
      }),
      asset({ mint: "nft", kind: "nft", valueUsd: 500 }),
      asset({ mint: "dust", kind: "token", valueUsd: null }),
    ]);
    assert.equal(split.tokenUsd, 100);
    assert.equal(split.confirmedUsd, 80);
    assert.equal(split.estimatedUsd, 20);
    assert.equal(split.nftQuotedUsd, 500);
    assert.equal(split.nftCount, 1);
    assert.equal(split.unpriced, 1);
    assert.equal(split.lowCount, 1);
    assert.equal(split.changeReliable, true);
  });

  it("keeps thin, disputed, and denylisted quotes out of the market-supported total", () => {
    const split = splitWealth([
      asset({
        mint: "thin",
        kind: "token",
        valueUsd: 400,
        priceCheck: { level: "LOW LIQUIDITY", reason: "thin", sources: ["Jupiter"], observedAt: "2026-12-30T00:00:00.000Z" },
      }),
      asset({
        mint: "fight",
        kind: "token",
        valueUsd: 900,
        priceCheck: { level: "PRICE DISPUTED", reason: "gap", sources: ["Jupiter", "DexScreener"], observedAt: "2026-12-30T00:00:00.000Z" },
      }),
      asset({
        mint: "bad",
        kind: "token",
        valueUsd: 50,
        alerts: { critical: 1, high: 0, medium: 0, low: 0, info: 0 },
        priceCheck: { level: "VERIFIED", reason: "agreed", sources: ["Jupiter", "DexScreener"], observedAt: "2026-12-30T00:00:00.000Z" },
      }),
    ]);
    assert.equal(split.confirmedUsd, 0);
    assert.equal(split.tokenUsd, null);
    assert.equal(split.illiquidUsd, 400);
    assert.equal(split.disputedUsd, 900);
    assert.equal(split.suspiciousUsd, 50);
  });
});
