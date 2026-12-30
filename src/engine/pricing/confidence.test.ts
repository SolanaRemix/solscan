import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyPrice } from "./confidence.ts";

describe("classifyPrice", () => {
  it("does not call a single fresh quote verified", () => {
    const row = classifyPrice({ jupiterUsd: 1, jupiterFresh: true, otherUsd: null, liquidityUsd: 2_000_000 });
    assert.equal(row.level, "LOW CONFIDENCE");
  });

  it("marks agreement with deep liquidity as verified", () => {
    const row = classifyPrice({ jupiterUsd: 1, jupiterFresh: true, otherUsd: 1.01, liquidityUsd: 300_000 });
    assert.equal(row.level, "VERIFIED");
  });

  it("flags a large disagreement", () => {
    const row = classifyPrice({ jupiterUsd: 1, jupiterFresh: true, otherUsd: 1.2, liquidityUsd: 300_000 });
    assert.equal(row.level, "LOW CONFIDENCE");
    assert.match(row.reason, /disagree/);
  });

  it("stays unpriced when Jupiter has no number", () => {
    assert.equal(classifyPrice({ jupiterUsd: null, jupiterFresh: false, otherUsd: 1, liquidityUsd: null }).level, "UNPRICED");
  });
});
