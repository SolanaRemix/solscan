import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readExit } from "./liquidity.ts";

describe("readExit", () => {
  it("does not treat missing liquidity as locked", () => {
    const read = readExit({ kind: "token", valueUsd: 20, liquidityUsd: null });
    assert.equal(read.label, "NO LIQUIDITY FIGURE");
    assert.match(read.detail, /not a lock/i);
  });

  it("flags a thin reported pool without calling it burned", () => {
    const read = readExit({ kind: "token", valueUsd: 40, liquidityUsd: 670 });
    assert.equal(read.label, "THIN EXIT");
    assert.doesNotMatch(read.detail, /is locked|was burned/);
  });

  it("flags a position that is large versus reported depth", () => {
    const read = readExit({ kind: "token", valueUsd: 8_000, liquidityUsd: 20_000 });
    assert.equal(read.label, "SIZE VS POOL");
  });

  it("keeps NFTs out of pool depth", () => {
    assert.equal(readExit({ kind: "nft", valueUsd: 100, liquidityUsd: 1_000_000 }).label, "NOT A POOL");
  });
});
