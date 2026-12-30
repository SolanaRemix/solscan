import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimatedUsd, rankHoldings, usdFromRaw } from "./rank.ts";

describe("rankHoldings", () => {
  it("keeps the raw balance in integer math", () => {
    assert.equal(usdFromRaw(1_500_000n, 6, 2), 3);
    assert.equal(usdFromRaw(10n ** 18n, 18, 1), 1);
    assert.equal(usdFromRaw(1n, 0, 0), 0);
  });

  it("prefers priced value over a larger raw balance with more decimals", () => {
    const ranked = rankHoldings(
      [
        { mint: "A", raw: 1_000_000_000_000n, decimals: 9, priceUsd: 0.000001, recognized: false },
        { mint: "B", raw: 2_000_000n, decimals: 6, priceUsd: 1, recognized: false },
        { mint: "C", raw: 10n ** 30n, decimals: null, priceUsd: null, recognized: false },
      ],
      3,
    );
    assert.equal(estimatedUsd(ranked.selected[0]!), 2);
    assert.deepEqual(
      ranked.selected.map((row) => row.mint),
      ["B", "A", "C"],
    );
  });

  it("keeps overflow mints visible as remaining instead of dropping them", () => {
    const ranked = rankHoldings(
      [
        { mint: "P", raw: 5_000_000_000n, decimals: 9, priceUsd: 0.01, recognized: false },
        { mint: "Q", raw: 3n, decimals: 0, priceUsd: 4, recognized: false },
      ],
      1,
    );
    assert.equal(ranked.selected[0]?.mint, "Q");
    assert.equal(ranked.remaining[0]?.mint, "P");
  });
});
