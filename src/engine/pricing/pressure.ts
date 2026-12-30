import type { MarketTape, PressureWindow, PressureWindowId } from "../types.ts";

export type PressureStatus = "signal" | "no-signal" | "no-activity" | "stale";
export type PressureSource = "organic" | "total" | null;
export type PressureBand = "strong-sell" | "sell" | "neutral" | "buy" | "strong-buy";

export type PressureReading = {
  status: PressureStatus;
  percent: number | null;
  band: PressureBand | null;
  phrase: "STRONG SELL" | "SELL" | "NEUTRAL" | "BUY" | "STRONG BUY" | "NO SIGNAL" | "NO ACTIVITY" | "STALE";
  windowId: PressureWindowId | null;
  windowLabel: string;
  source: PressureSource;
  buy: number | null;
  sell: number | null;
};

const STALE_MS = 15 * 60 * 1000;

const SPECS: { id: PressureWindowId; label: string; field: "stats5m" | "stats1h" | "stats6h" | "stats24h" }[] = [
  { id: "5m", label: "5 MIN", field: "stats5m" },
  { id: "1h", label: "1 HOUR", field: "stats1h" },
  { id: "6h", label: "6 HOUR", field: "stats6h" },
  { id: "24h", label: "24 HOUR", field: "stats24h" },
];

type StatsLike = {
  buyVolume?: number;
  sellVolume?: number;
  buyOrganicVolume?: number;
  sellOrganicVolume?: number;
};

export type TapeSource = {
  mcap?: number;
  fdv?: number;
  updatedAt?: string;
  stats5m?: StatsLike | null;
  stats1h?: StatsLike | null;
  stats6h?: StatsLike | null;
  stats24h?: StatsLike | null;
};

function finite(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return value;
}

export function marketTape(token: TapeSource | null | undefined, observedAt: string): MarketTape | null {
  if (!token) return null;
  const windows: PressureWindow[] = [];
  for (const spec of SPECS) {
    if (!Object.prototype.hasOwnProperty.call(token, spec.field)) continue;
    const stats = token[spec.field];
    if (stats == null || typeof stats !== "object") {
      windows.push({ id: spec.id, label: spec.label, present: false, buy: null, sell: null, organicBuy: null, organicSell: null });
      continue;
    }
    windows.push({
      id: spec.id,
      label: spec.label,
      present: true,
      buy: finite(stats.buyVolume),
      sell: finite(stats.sellVolume),
      organicBuy: finite(stats.buyOrganicVolume),
      organicSell: finite(stats.sellOrganicVolume),
    });
  }
  return {
    mcap: finite(token.mcap),
    fdv: finite(token.fdv),
    updatedAt: typeof token.updatedAt === "string" ? token.updatedAt : null,
    observedAt,
    windows,
  };
}

function usable(value: number | null): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return value;
}

export function pairSource(window: PressureWindow): { source: PressureSource; buy: number | null; sell: number | null } {
  const organicBuy = usable(window.organicBuy);
  const organicSell = usable(window.organicSell);
  if (organicBuy != null && organicSell != null) return { source: "organic", buy: organicBuy, sell: organicSell };
  const buy = usable(window.buy);
  const sell = usable(window.sell);
  if (buy != null && sell != null) return { source: "total", buy, sell };
  return { source: null, buy: null, sell: null };
}

export function bandFor(percent: number): PressureBand {
  if (percent <= 20) return "strong-sell";
  if (percent <= 40) return "sell";
  if (percent <= 60) return "neutral";
  if (percent <= 80) return "buy";
  return "strong-buy";
}

function phraseFor(band: PressureBand): PressureReading["phrase"] {
  if (band === "strong-sell") return "STRONG SELL";
  if (band === "sell") return "SELL";
  if (band === "neutral") return "NEUTRAL";
  if (band === "buy") return "BUY";
  return "STRONG BUY";
}

function blank(status: "no-signal" | "no-activity", label: string, id: PressureWindowId | null): PressureReading {
  return {
    status,
    percent: null,
    band: null,
    phrase: status === "no-activity" ? "NO ACTIVITY" : "NO SIGNAL",
    windowId: id,
    windowLabel: label,
    source: null,
    buy: null,
    sell: null,
  };
}

export function readPressure(
  window: PressureWindow | undefined,
  options: { updatedAt: string | null; now: number; staleAfterMs?: number },
): PressureReading {
  const label = window?.label ?? "—";
  const id = window?.id ?? null;
  if (!window?.present) return blank("no-signal", label, id);
  const picked = pairSource(window);
  if (picked.source == null || picked.buy == null || picked.sell == null) return blank("no-signal", label, id);
  if (picked.buy === 0 && picked.sell === 0) {
    return {
      status: "no-activity",
      percent: null,
      band: null,
      phrase: "NO ACTIVITY",
      windowId: id,
      windowLabel: label,
      source: picked.source,
      buy: 0,
      sell: 0,
    };
  }
  const total = picked.buy + picked.sell;
  const raw = (picked.buy / total) * 100;
  if (!Number.isFinite(raw)) return blank("no-signal", label, id);
  const percent = Math.round(raw * 10) / 10;
  const band = bandFor(percent);
  const updated = options.updatedAt ? new Date(options.updatedAt).getTime() : Number.NaN;
  const stale = Number.isFinite(updated) && options.now - updated > (options.staleAfterMs ?? STALE_MS);
  return {
    status: stale ? "stale" : "signal",
    percent,
    band,
    phrase: stale ? "STALE" : phraseFor(band),
    windowId: id,
    windowLabel: label,
    source: picked.source,
    buy: picked.buy,
    sell: picked.sell,
  };
}
