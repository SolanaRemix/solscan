import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PressureWindow } from "../types.ts";
import { marketTape, readPressure } from "./pressure.ts";

const NOW = Date.parse("2026-12-30T22:00:00.000Z");
const FRESH = "2026-12-30T21:59:00.000Z";

function win(partial: Partial<PressureWindow>): PressureWindow {
  return {
    id: "5m",
    label: "5 MIN",
    present: true,
    buy: null,
    sell: null,
    organicBuy: null,
    organicSell: null,
    ...partial,
  };
}

describe("buy sell pressure", () => {
  it("calculates 80 buy and 20 sell as 80 percent", () => {
    const reading = readPressure(win({ buy: 80, sell: 20 }), { updatedAt: FRESH, now: NOW });
    assert.equal(reading.percent, 80);
    assert.equal(reading.phrase, "BUY");
    assert.equal(reading.source, "total");
  });

  it("calculates 20 buy and 80 sell as 20 percent", () => {
    const reading = readPressure(win({ buy: 20, sell: 80 }), { updatedAt: FRESH, now: NOW });
    assert.equal(reading.percent, 20);
    assert.equal(reading.phrase, "STRONG SELL");
  });

  it("calculates an even book as 50 percent", () => {
    const reading = readPressure(win({ buy: 50, sell: 50 }), { updatedAt: FRESH, now: NOW });
    assert.equal(reading.percent, 50);
    assert.equal(reading.phrase, "NEUTRAL");
  });

  it("does not turn zero volume into 50 percent", () => {
    const reading = readPressure(win({ buy: 0, sell: 0 }), { updatedAt: FRESH, now: NOW });
    assert.equal(reading.percent, null);
    assert.equal(reading.phrase, "NO ACTIVITY");
  });

  it("returns no signal when volume is missing or invalid", () => {
    assert.equal(readPressure(undefined, { updatedAt: FRESH, now: NOW }).phrase, "NO SIGNAL");
    assert.equal(readPressure(win({ buy: Number.NaN, sell: 10 }), { updatedAt: FRESH, now: NOW }).phrase, "NO SIGNAL");
    assert.equal(readPressure(win({ present: false, buy: 80, sell: 20 }), { updatedAt: FRESH, now: NOW }).phrase, "NO SIGNAL");
    assert.equal(readPressure(win({ buy: -5, sell: 10 }), { updatedAt: FRESH, now: NOW }).phrase, "NO SIGNAL");
  });

  it("prefers a complete organic pair and never mixes it with total volume", () => {
    const organic = readPressure(win({ buy: 20, sell: 80, organicBuy: 80, organicSell: 20 }), { updatedAt: FRESH, now: NOW });
    assert.equal(organic.percent, 80);
    assert.equal(organic.source, "organic");
    const mixed = readPressure(win({ buy: 10, sell: 90, organicBuy: 80, organicSell: null }), { updatedAt: FRESH, now: NOW });
    assert.equal(mixed.percent, 10);
    assert.equal(mixed.source, "total");
    const half = readPressure(win({ buy: null, sell: 90, organicBuy: 80, organicSell: null }), { updatedAt: FRESH, now: NOW });
    assert.equal(half.phrase, "NO SIGNAL");
  });

  it("keeps the last percent when the provider timestamp is stale", () => {
    const reading = readPressure(win({ buy: 80, sell: 20 }), { updatedAt: "2026-12-30T21:00:00.000Z", now: NOW });
    assert.equal(reading.status, "stale");
    assert.equal(reading.percent, 80);
    assert.equal(reading.phrase, "STALE");
  });

  it("does not invent 15 minute or 4 hour windows", () => {
    const tape = marketTape({ stats24h: { buyVolume: 80, sellVolume: 20 }, updatedAt: FRESH }, FRESH);
    assert.deepEqual(
      tape?.windows.map((row) => row.id),
      ["24h"],
    );
    assert.equal(tape?.windows.some((row) => row.id === "5m"), false);
  });

  it("marks 81 percent as strong buying", () => {
    const reading = readPressure(win({ buy: 81, sell: 19 }), { updatedAt: FRESH, now: NOW });
    assert.equal(reading.percent, 81);
    assert.equal(reading.phrase, "STRONG BUY");
  });
});
