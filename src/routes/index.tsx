import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ConnectPanel } from "@/components/solscan/connect-panel";
import { ago, money, short, signedPct } from "@/components/solscan/format";
import type { AssetRecord } from "@/engine/types";
import type { TickerRow } from "@/engine/pricing/ticker";
import { QuantumOverview } from "@/components/solscan/quantum-overview";
import { Shell } from "@/components/solscan/shell";
import { useTicker } from "@/components/solscan/use-ticker";
import { useSession } from "@/components/solscan/store";
import { usePortfolio } from "@/components/solscan/use-portfolio";
import { useWallet } from "@/components/solscan/use-wallet";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const manual = useSession((s) => s.manualAddress);
  const setManual = useSession((s) => s.setManualAddress);
  const { wallet, walletName, disconnect } = useWallet();
  const address = manual ?? wallet;
  const scan = usePortfolio(address);
  const ticker = useTicker();
  const mode = manual ? "Read-only address" : walletName ? `Connected ${walletName}` : null;
  const [copied, setCopied] = useState(false);

  return (
    <Shell>
      <div className="flex items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold leading-tight">Overview</h1>
        <p className="text-xs text-faint">{ticker.rows[0]?.status ?? "DELAYED"}</p>
      </div>
      <Tape rows={ticker.rows} assets={scan.report?.assets ?? []} now={scan.now} error={ticker.error} />
      {address && mode ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="min-w-0 text-sm text-muted">
            <span className="block text-xs uppercase tracking-wide text-cyan">{mode}</span>
            <span className="block truncate font-mono">{short(address, 6, 6)}</span>
          </p>
          <button
            type="button"
            className="btn btn-ghost shrink-0"
            onClick={() => {
              void navigator.clipboard.writeText(address).then(
                () => setCopied(true),
                () => setCopied(false),
              );
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            className="btn btn-ghost shrink-0"
            onClick={() => {
              if (manual) setManual(null);
              else void disconnect();
            }}
          >
            Disconnect
          </button>
        </div>
      ) : null}
      {address ? (
        <QuantumOverview
          report={scan.report}
          phase={scan.phase}
          error={scan.error}
          onRefresh={scan.refresh}
          now={scan.now}
          fetchedAt={scan.fetchedAt}
          preview={scan.preview}
        />
      ) : (
        <ConnectPanel />
      )}
    </Shell>
  );
}

function Tape({ rows, assets, now, error }: { rows: TickerRow[]; assets: AssetRecord[]; now: number; error: string | null }) {
  const seen = new Set(rows.map((row) => row.symbol));
  const extras = assets
    .filter((asset) => asset.kind !== "nft" && asset.symbol && !seen.has(asset.symbol) && (asset.valueUsd != null || asset.price.change24h != null))
    .slice()
    .sort((a, b) => Math.abs(b.price.change24h ?? 0) - Math.abs(a.price.change24h ?? 0))
    .slice(0, 4);
  return (
    <section className="card mt-4 overflow-hidden p-3">
      <div className="flex gap-3 overflow-x-auto">
        {rows.map((row) => (
          <Chip key={row.mint} symbol={row.symbol} usd={row.usd} change={row.change24h} status={row.status} when={row.observedAt ? ago(row.observedAt) : "—"} />
        ))}
        {extras.map((asset) => (
          <Chip key={asset.mint} symbol={asset.symbol} usd={asset.price.usd} change={asset.price.change24h} status={holdingStatus(asset, now)} when={asset.price.observedAt ? ago(asset.price.observedAt) : "—"} />
        ))}
        {!rows.length && !extras.length ? <p className="text-sm text-muted">{error ?? "Waiting for Jupiter…"}</p> : null}
      </div>
    </section>
  );
}

function holdingStatus(asset: AssetRecord, now: number) {
  if (asset.price.usd == null) return "OFFLINE";
  const age = now - new Date(asset.price.observedAt).getTime();
  if (asset.price.freshness === "stale" || age > 180_000) return "STALE";
  return "DELAYED";
}

function Chip({ symbol, usd, change, status, when }: { symbol: string; usd: number | null; change: number | null; status: string; when: string }) {
  return (
    <div className="min-w-32 rounded-lg border border-line bg-ink px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-faint">{symbol}</p>
        <p className={status === "OFFLINE" ? "text-xs text-ember" : status === "STALE" ? "text-xs text-amber" : "text-xs text-muted"}>{status}</p>
      </div>
      <p className="mt-1 font-mono text-lg text-cyan">{usd == null ? "—" : money(usd)}</p>
      <p className="text-xs text-muted">
        {signedPct(change)} · {when}
      </p>
    </div>
  );
}
