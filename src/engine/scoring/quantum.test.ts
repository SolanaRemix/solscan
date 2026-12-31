import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AssetRecord, PortfolioReport } from "../types.ts";
import { nftStance, quantumGauges, shouldApplyReport, visibleReport } from "./quantum.ts";

function asset(partial: Partial<AssetRecord> & Pick<AssetRecord, "mint" | "valueUsd" | "kind">): AssetRecord {
  return {
    network: "solana-mainnet",
    program: "spl-token",
    balanceRaw: "1",
    decimals: 0,
    balanceUi: "1",
    accounts: 1,
    name: partial.mint,
    symbol: partial.mint,
    icon: null,
    recognized: false,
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
    price: { usd: partial.valueUsd, change24h: null, source: "test", observedAt: "2026-12-30T00:00:00.000Z", blockId: null, freshness: partial.valueUsd == null ? "unpriced" : "live" },
    score: {
      value: partial.kind === "native" ? 95 : 80,
      classification: "Moderate-low risk",
      confidence: 0.7,
      coverage: 1,
      breakdown: [
        { id: "authority", label: "Token authority", status: "scored", score: 90 },
        { id: "extensions", label: "Token extensions", status: "scored", score: 90 },
        { id: "holders", label: "Holder concentration", status: "scored", score: 80 },
        { id: "liquidity", label: "Liquidity", status: "scored", score: 70 },
        { id: "metadata", label: "Metadata", status: "scored", score: 80 },
        { id: "developer", label: "Creator history", status: "unknown", score: null },
        { id: "behavior", label: "Trading behavior", status: "unknown", score: null },
      ],
    },
    findings: [],
    alerts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
    ...partial,
  };
}

function report(assets: AssetRecord[], extra: Partial<PortfolioReport> = {}): PortfolioReport {
  return {
    ok: true,
    address: "Wallet111",
    checkedAt: "2026-12-30T00:00:00.000Z",
    slot: 1,
    solLamports: 1,
    assets,
    hiddenZeroAccounts: 0,
    analyzedMints: assets.length,
    skippedMints: 0,
    remaining: [],
    coverage: { discovered: assets.length, analyzed: assets.length, remaining: 0, unsupported: 0, unpriced: 0, failed: [] },
    timing: { startedAt: "2026-12-30T00:00:00.000Z", finishedAt: "2026-12-30T00:00:01.000Z", durationMs: 1000, priceObservedAt: null, metadataObservedAt: null, rpcStatus: "ok" },
    totals: { pricedUsd: 10, change24hUsd: null, change24hPct: null, changeReliable: false, assetCount: assets.length, criticalAlerts: 0, reviewCount: 0 },
    portfolioScore: { status: "scored", value: 88, classification: "Moderate-low risk", confidence: 0.6, coverage: 1, notes: ["Value-weighted."], components: [] },
    wallet: {
      sampleSize: 1,
      failedInSample: 0,
      oldestSampleAt: null,
      newestSampleAt: null,
      ageEstimate: "UNKNOWN",
      programsObserved: [],
      programNote: "UNKNOWN",
      maliciousExposure: "No denylist match for this wallet. The embedded list is sparse, so a miss is not a clean bill of health.",
      concentration: "SOL is about 100% of priced value.",
      ownershipNote: "Not clustered.",
    },
    sources: [],
    ...extra,
  };
}

describe("quantum gauges", () => {
  it("keeps liquidity unknown when priced coverage of that category is thin", () => {
    const gauges = quantumGauges(report([asset({ mint: "A", kind: "token", valueUsd: 10, score: { value: 80, classification: "Moderate-low risk", confidence: 0.5, coverage: 0.2, breakdown: [{ id: "liquidity", label: "Liquidity", status: "unknown", score: null }] } })]));
    const liquidity = gauges.find((row) => row.id === "liquidity");
    assert.equal(liquidity?.value, null);
  });

  it("does not treat a denylist miss as a high-confidence clean wallet", () => {
    const exposure = quantumGauges(report([asset({ mint: "SOL", kind: "native", valueUsd: 10 })])).find((row) => row.id === "exposure");
    assert.ok((exposure?.confidence ?? 1) <= 0.4);
  });

  it("rejects a late report from another wallet", () => {
    assert.equal(shouldApplyReport("A", "B", false), false);
    assert.equal(shouldApplyReport("A", "A", true), false);
    assert.equal(shouldApplyReport("A", "A", false), true);
    assert.equal(visibleReport("B", { address: "A" }), null);
    assert.equal(visibleReport(null, { address: "A" }), null);
    assert.equal(visibleReport("A", { address: "A" })?.address, "A");
  });

  it("does not invent an NFT sale price", () => {
    assert.equal(nftStance(asset({ mint: "N", kind: "nft", valueUsd: null })).label, "NO MEANINGFUL MARKET");
    assert.equal(nftStance(asset({ mint: "N", kind: "nft", valueUsd: 2 })).label, "UNVERIFIED");
  });
});
