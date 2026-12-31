import { useState } from "react";
import type { AssetRecord, MarketTape, PressureWindowId } from "@/engine/types";
import { readPressure } from "@/engine/pricing/pressure";
import { money, short, signedPct, unitPrice } from "./format";
import { TokenIcon } from "./token-icon";

const WINDOWS: { id: PressureWindowId; label: string }[] = [
  { id: "5m", label: "5m" },
  { id: "1h", label: "1h" },
  { id: "6h", label: "6h" },
  { id: "24h", label: "24h" },
];

export function WindowSwitch({ value, onChange }: { value: PressureWindowId; onChange: (id: PressureWindowId) => void }) {
  return (
    <div className="flex gap-2" role="tablist" aria-label="Pressure window">
      {WINDOWS.map((row) => (
        <button
          key={row.id}
          type="button"
          role="tab"
          aria-selected={value === row.id}
          className={value === row.id ? "btn btn-primary min-h-11 px-3" : "btn btn-ghost min-h-11 px-3"}
          onClick={() => onChange(row.id)}
        >
          {row.label}
        </button>
      ))}
    </div>
  );
}

export function PressureScale({ market, windowId, now }: { market: MarketTape | null | undefined; windowId: PressureWindowId; now: number }) {
  const reading = readPressure(market?.windows.find((row) => row.id === windowId), {
    updatedAt: market?.updatedAt ?? null,
    now,
  });
  const live = reading.status === "signal";
  const label =
    reading.percent == null ? reading.phrase : `${Number.isInteger(reading.percent) ? reading.percent : reading.percent.toFixed(1)}% ${reading.phrase}`;
  return (
    <div className="mt-2">
      <div className="flex items-baseline justify-between gap-2">
        <p className={`font-mono text-xs ${tone(reading.phrase)}`}>{label}</p>
        <p className="text-xs text-faint">{reading.windowLabel}</p>
      </div>
      <div
        className="pressure-track mt-1"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={reading.percent ?? undefined}
        aria-label={reading.percent == null ? `${reading.phrase}. ${reading.windowLabel}. Not a prediction.` : `${reading.percent}% buy pressure. ${reading.windowLabel}. Market observation, not a prediction.`}
      >
        <div className={live || reading.status === "stale" ? "pressure-gradient" : "pressure-empty"} />
        {reading.percent != null ? <span className={reading.status === "stale" ? "pressure-marker is-stale" : "pressure-marker"} style={{ left: `${reading.percent}%` }} /> : null}
      </div>
      <div className="mt-1 flex justify-between text-xs text-faint">
        <span>SELL</span>
        <span>NEUTRAL</span>
        <span>BUY</span>
      </div>
    </div>
  );
}

function tone(phrase: string) {
  if (phrase === "STRONG SELL" || phrase === "SELL") return "text-pink";
  if (phrase === "NEUTRAL") return "text-amber";
  if (phrase === "BUY" || phrase === "STRONG BUY") return "text-good";
  if (phrase === "STALE") return "text-amber";
  return "text-faint";
}

export function HoldingRow({ asset, windowId, now }: { asset: AssetRecord; windowId: PressureWindowId; now: number }) {
  const [open, setOpen] = useState(false);
  const window = asset.market?.windows.find((row) => row.id === windowId);
  const reading = readPressure(window, { updatedAt: asset.market?.updatedAt ?? null, now });
  const change = asset.price.freshness === "unpriced" ? null : asset.price.change24h;
  return (
    <article className="glass p-3">
      <div className="flex gap-3">
        <TokenIcon src={asset.icon} symbol={asset.symbol} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">{asset.name}</p>
              <p className="truncate text-xs text-muted">
                {asset.symbol} · {asset.balanceUi ?? "—"}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm text-cyan">{asset.valueUsd == null ? "—" : money(asset.valueUsd)}</p>
              <p className="text-xs text-faint">{asset.priceCheck?.level ?? (asset.valueUsd == null ? "UNPRICED" : "SINGLE SOURCE")}</p>
              <p className="text-xs text-faint">{asset.score.value == null ? "Score unknown" : `Score ${asset.score.value}`}</p>
              <p className={change == null ? "text-xs text-faint" : change < 0 ? "text-xs text-ember" : "text-xs text-good"}>{change == null ? "24h —" : signedPct(change)}</p>
            </div>
          </div>
          <PressureScale market={asset.market} windowId={windowId} now={now} />
          <p className="mt-1 text-xs text-faint">
            Liquidity {asset.metadata.liquidityUsd == null ? "UNAVAILABLE" : money(asset.metadata.liquidityUsd)} · exit quote unavailable
          </p>
        </div>
      </div>
      <button type="button" className="btn btn-ghost mt-2 w-full" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? "Hide details" : "Details"}
      </button>
      {open ? (
        <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
          <Detail label="Mint" value={short(asset.mint, 4, 4)} />
          <Detail label="Price" value={asset.valueUsd == null ? "UNPRICED" : unitPrice(asset.price.usd)} />
          <Detail label="Market cap" value={asset.market?.mcap == null ? "—" : money(asset.market.mcap)} />
          <Detail label="Liquidity" value={asset.metadata.liquidityUsd == null ? "—" : money(asset.metadata.liquidityUsd)} />
          <Detail label="Buy volume" value={reading.buy == null ? "—" : money(reading.buy)} />
          <Detail label="Sell volume" value={reading.sell == null ? "—" : money(reading.sell)} />
          <Detail label="Organic buy" value={window?.organicBuy == null ? "—" : money(window.organicBuy)} />
          <Detail label="Organic sell" value={window?.organicSell == null ? "—" : money(window.organicSell)} />
          <Detail label="Volume source" value={reading.source ?? "none"} />
          <Detail label="Updated" value={asset.market?.updatedAt ? new Date(asset.market.updatedAt).toLocaleTimeString() : "—"} />
          <Detail label="Security" value={asset.score.value == null ? "Unknown" : String(asset.score.value)} />
          <Detail label="Price check" value={asset.priceCheck?.level ?? (asset.valueUsd == null ? "UNPRICED" : "LOW CONFIDENCE")} />
        </dl>
      ) : null}
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-faint">{label}</dt>
      <dd className="font-mono text-fg">{value}</dd>
    </div>
  );
}
