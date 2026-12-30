import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { PortfolioPreview, PortfolioReport, PressureWindowId } from "@/engine/types";
import { nftBook, quantumGauges } from "@/engine/scoring/quantum";
import { splitWealth } from "@/engine/scoring/wealth";
import { HoldingRow, WindowSwitch } from "./pressure-scale";
import { money, signedPct } from "./format";
import { Gauge } from "./gauge";

export function QuantumOverview({
  report,
  phase,
  error,
  onRefresh,
  now,
  fetchedAt,
  preview,
}: {
  report: PortfolioReport | null;
  phase: "idle" | "loading" | "ready" | "error";
  error: string | null;
  onRefresh: () => void;
  now: number;
  fetchedAt: number | null;
  preview: PortfolioPreview | null;
}) {
  const [windowId, setWindowId] = useState<PressureWindowId>("5m");
  if (phase === "loading" && !report) {
    return (
      <section className="glass mt-5 p-5">
        <p className="kicker scan-dot">Reading wallet</p>
        <p className="mt-2 text-sm text-muted">{preview?.ok ? `${preview.discovered} assets found.` : "Waiting for this address."}</p>
      </section>
    );
  }
  if ((phase === "error" || report?.ok === false) && !report?.assets.length) {
    return (
      <section className="glass mt-5 p-5">
        <h2 className="text-xl font-semibold">Wallet unread</h2>
        <p className="mt-2 text-sm text-amber">{error ?? report?.error ?? "The chain or a price source failed."}</p>
        <button type="button" className="btn btn-primary mt-4" onClick={onRefresh}>
          Try again
        </button>
      </section>
    );
  }
  if (!report) return null;

  const health = quantumGauges(report).find((gauge) => gauge.id === "health");
  const wealth = splitWealth(report.assets);
  const nfts = nftBook(report.assets);
  const critical = report.assets.reduce((sum, asset) => sum + asset.alerts.critical, 0);
  const review = report.assets.reduce((sum, asset) => sum + asset.alerts.high + asset.alerts.medium, 0);
  const issues = report.assets.filter((asset) => asset.alerts.critical + asset.alerts.high + asset.alerts.medium > 0).length;
  const clear = report.ok && health?.value != null && critical + review === 0;
  const riskTone = critical > 0 ? "text-ember" : review > 0 ? "text-amber" : clear ? "text-good" : "text-faint";
  const headline = wealth.confirmedUsd > 0 ? wealth.confirmedUsd : null;
  const next = fetchedAt == null ? null : Math.max(0, Math.ceil((fetchedAt + 60_000 - now) / 1000));
  const age = report.timing.priceObservedAt ? now - new Date(report.timing.priceObservedAt).getTime() : null;
  const tape = report.timing.rpcStatus === "down" ? "OFFLINE" : age != null && age > 180_000 ? "STALE" : "DELAYED";
  const holdings = report.assets.filter((asset) => asset.kind !== "nft").slice(0, 6);

  return (
    <div className="mt-5 grid gap-4">
      <section className="glass p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="kicker">{headline == null ? "No cross-checked total" : "Market-supported"}</p>
          <p className={tape === "OFFLINE" ? "text-xs text-ember" : tape === "STALE" ? "text-xs text-amber" : "text-xs text-muted"}>{tape}</p>
        </div>
        <p className={`mt-1 font-mono text-4xl font-semibold tracking-tight ${headline == null ? "text-amber" : "text-cyan"}`}>{headline == null ? "—" : money(headline)}</p>
        <p className={`mt-1 font-mono text-sm ${!wealth.changeReliable ? "text-faint" : (wealth.change24hPct ?? 0) < 0 ? "text-ember" : "text-good"}`}>
          {wealth.changeReliable ? `24h ${signedPct(wealth.change24hPct)}` : "24h —"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Chip label="Single source" value={money(wealth.estimatedUsd)} />
          <Chip label="Illiquid" value={money(wealth.illiquidUsd)} />
          <Chip label="Disputed" value={money(wealth.disputedUsd)} />
          <Chip label="Unpriced" value={String(wealth.unpriced)} />
          <Chip label="Next" value={next == null ? "—" : `${next}s`} />
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <article className="card flex flex-col items-center px-2 py-3">
          <Gauge value={health?.value ?? null} label="Health" compact />
          <p className="mt-1 text-center text-xs text-muted">{health?.value == null ? "Unknown" : health.category}</p>
        </article>
        <article className="card flex flex-col items-center justify-center px-2 py-3 text-center">
          <p className="kicker">Risk</p>
          <p className={`mt-2 font-mono text-3xl font-semibold ${riskTone}`}>{critical + review}</p>
          <p className="text-xs text-faint">{critical} critical</p>
        </article>
        <Link to="/security" className="card flex flex-col items-center justify-center px-2 py-3 text-center">
          <p className="kicker">Action</p>
          <p className={`mt-2 font-mono text-3xl font-semibold ${riskTone}`}>{issues}</p>
          <p className="text-xs text-faint">to review</p>
        </Link>
      </section>

      {report.coverage.remaining > 0 ? (
        <p className="text-xs text-amber">
          {report.coverage.remaining} holdings were discovered and not fully analyzed. Their value is not in the total. See Portfolio for the reason.
        </p>
      ) : null}
      {nfts.count ? (
        <Link to="/nft" search={{ q: "" }} className="card flex items-center justify-between px-4 py-3">
          <span className="text-sm">NFTs</span>
          <span className="font-mono text-sm">
            <span className="text-faint">{nfts.none} none</span>
            <span className="text-amber"> · {nfts.quote} unverified</span>
            <span className="text-ember"> · {nfts.spam} spam</span>
          </span>
        </Link>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <WindowSwitch value={windowId} onChange={setWindowId} />
        <button type="button" className="btn btn-ghost shrink-0" onClick={onRefresh}>
          Refresh
        </button>
      </div>
      <div className="grid gap-3">
        {holdings.map((asset) => (
          <HoldingRow key={asset.mint} asset={asset} windowId={windowId} now={now} />
        ))}
      </div>
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-lg border border-line bg-ink px-2 py-1 text-faint">
      {label} <span className="font-mono text-fg">{value}</span>
    </span>
  );
}
