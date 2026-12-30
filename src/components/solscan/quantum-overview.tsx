import { Link } from "@tanstack/react-router";
import type { PortfolioPreview, PortfolioReport } from "@/engine/types";
import { nftStance, quantumGauges } from "@/engine/scoring/quantum";
import { splitWealth } from "@/engine/scoring/wealth";
import { money, short, signedPct } from "./format";
import { Gauge } from "./gauge";
import { TokenIcon } from "./token-icon";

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
  if (phase === "loading" && !report) {
    return (
      <section className="glass mt-5 p-5">
        <p className="kicker scan-dot">Reading wallet</p>
        <h2 className="mt-2 text-xl font-semibold">Previous wallet is hidden</h2>
        <p className="mt-2 text-sm text-muted">
          {preview?.ok
            ? `${preview.discovered} assets found. Prices and security evidence are still loading. Nothing is signed.`
            : "This address has not returned yet. The last wallet’s balances stay off the screen."}
        </p>
      </section>
    );
  }
  if ((phase === "error" || report?.ok === false) && !report?.assets.length) {
    return (
      <section className="glass mt-5 p-5">
        <h2 className="text-xl font-semibold">This wallet could not be read</h2>
        <p className="mt-2 text-sm text-amber">{error ?? report?.error ?? "The chain or a price source failed."}</p>
        <button type="button" className="btn btn-primary mt-4" onClick={onRefresh}>
          Try again
        </button>
      </section>
    );
  }
  if (!report) return null;

  const gauges = quantumGauges(report);
  const wealth = splitWealth(report.assets);
  const next = fetchedAt == null ? null : Math.max(0, Math.ceil((fetchedAt + 60_000 - now) / 1000));
  const actions = report.assets
    .flatMap((asset) =>
      asset.findings
        .filter((finding) => finding.severity === "CRITICAL" || finding.severity === "HIGH" || finding.severity === "MEDIUM")
        .map((finding) => ({ asset, finding })),
    )
    .slice(0, 4);
  const holdings = report.assets.filter((asset) => asset.kind !== "nft").slice(0, 5);
  const nfts = report.assets.filter((asset) => asset.kind === "nft");
  const movers = report.assets
    .filter((asset) => asset.kind !== "nft" && asset.price.change24h != null && asset.valueUsd != null)
    .slice()
    .sort((a, b) => Math.abs(b.price.change24h ?? 0) - Math.abs(a.price.change24h ?? 0))
    .slice(0, 3);
  const pricedBook = (wealth.confirmedUsd + wealth.estimatedUsd) || 0;
  const crossShare = pricedBook > 0 ? Math.round((wealth.confirmedUsd / pricedBook) * 100) : 0;

  return (
    <div className="mt-5 grid gap-4">
      <section className="glass p-4">
        <p className="kicker">Priced tokens</p>
        <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-cyan">{wealth.tokenUsd == null ? "—" : money(wealth.tokenUsd)}</p>
        <p className={`mt-1 font-mono text-sm ${!wealth.changeReliable ? "text-muted" : (wealth.change24hPct ?? 0) < 0 ? "text-ember" : "text-good"}`}>
          {wealth.changeReliable ? `24h ${signedPct(wealth.change24hPct)} · ${money(wealth.change24hUsd)}` : "24h withheld"}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Cross-checked {money(wealth.confirmedUsd)} across {wealth.verifiedCount + wealth.crossCount} assets. Low-confidence estimate {money(wealth.estimatedUsd)}. {crossShare}% of this token figure was checked against a second source.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <Stat label="Unpriced" value={String(wealth.unpriced)} />
          <Stat label="NFT quotes" value={wealth.nftCount ? `${wealth.nftCount} excluded` : "None"} />
          <Stat label="Last refresh" value={new Date(report.checkedAt).toLocaleTimeString()} />
          <Stat label="Next" value={next == null ? "—" : `${next}s`} />
          <Stat label="Network" value={report.timing.rpcStatus} />
          <Stat label="Slot" value={report.slot == null ? "—" : String(report.slot)} />
          <Stat label="Score confidence" value={`${Math.round(report.portfolioScore.confidence * 100)}%`} />
          <Stat label="Failed sources" value={String(report.coverage.failed.length)} />
        </dl>
        {wealth.nftCount ? (
          <p className="mt-3 text-xs text-amber">NFT quotes of {money(wealth.nftQuotedUsd)} are not added to this total. A listing or a Jupiter quote is not a completed sale.</p>
        ) : null}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {gauges.map((gauge) => (
          <Link key={gauge.id} to="/security" className="card flex flex-col p-3">
            <Gauge value={gauge.value} label={gauge.label} compact />
            <p className="mt-2 text-center text-xs text-muted">{gauge.category}</p>
            <p className="text-center text-xs text-faint">Confidence {Math.round(gauge.confidence * 100)}%</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{gauge.factors[0]}</p>
          </Link>
        ))}
      </section>

      <section className="card p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold">Priority actions</h2>
          <Link to="/security" className="text-xs text-cyan">
            All evidence
          </Link>
        </div>
        {actions.length ? (
          <ul className="mt-3 grid gap-3">
            {actions.map(({ asset, finding }) => (
              <li key={`${asset.mint}-${finding.id}`} className="border-t border-line pt-3 first:border-0 first:pt-0">
                <Link to="/asset" search={{ mint: asset.mint }} className="block">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{asset.symbol}</span>
                    <span className={finding.severity === "CRITICAL" ? "text-xs text-ember" : finding.severity === "HIGH" ? "text-xs text-amber" : "text-xs text-muted"}>
                      {finding.severity} · {Math.round(finding.confidence * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-fg">{finding.evidence}</p>
                  <p className="mt-1 text-xs text-muted">Why it matters: {finding.category}. Source: {finding.source}.</p>
                  <p className="mt-1 text-xs text-faint">Next: {finding.action}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No critical, high, or medium findings in the analyzed set. Unknown is not the same as safe.</p>
        )}
      </section>

      {movers.length ? (
        <section className="card p-4">
          <h2 className="text-base font-semibold">Largest priced moves</h2>
          <ul className="mt-3 grid gap-2">
            {movers.map((asset) => (
              <li key={asset.mint} className="flex items-center justify-between gap-3 text-sm">
                <span>{asset.symbol}</span>
                <span className="font-mono text-cyan">{signedPct(asset.price.change24h)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-faint">From the Jupiter quote already on the holding. Not a live tape.</p>
        </section>
      ) : null}

      <section className="card p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold">Largest holdings</h2>
          <Link to="/portfolio" className="text-xs text-cyan">
            Full book
          </Link>
        </div>
        <ul className="mt-3 grid gap-3">
          {holdings.map((asset) => (
            <li key={asset.mint}>
              <Link to="/asset" search={{ mint: asset.mint }} className="flex items-center gap-3">
                <TokenIcon src={asset.icon} symbol={asset.symbol} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{asset.name}</span>
                  <span className="block truncate font-mono text-xs text-faint">
                    {asset.symbol} · {asset.balanceUi ?? "—"}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-mono text-sm text-cyan">{asset.valueUsd == null ? "Unpriced" : money(asset.valueUsd)}</span>
                  <span className="block text-xs text-faint">{asset.priceCheck?.level ?? (asset.valueUsd == null ? "UNPRICED" : "LOW CONFIDENCE")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {report.remaining.length ? (
          <p className="mt-3 text-xs text-amber">
            {report.remaining.length} more mints were discovered and not scored. {short(report.remaining[0]?.mint ?? "", 4, 4)} is one of them.
          </p>
        ) : null}
      </section>

      {nfts.length ? (
        <section className="card p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-base font-semibold">NFT exposure</h2>
            <Link to="/nft" search={{ q: "" }} className="text-xs text-cyan">
              NFT desk
            </Link>
          </div>
          <ul className="mt-3 grid gap-2 text-sm">
            {nfts.slice(0, 4).map((asset) => {
              const stance = nftStance(asset);
              return (
                <li key={asset.mint}>
                  <Link to="/asset" search={{ mint: asset.mint }} className="flex items-center justify-between gap-3">
                    <span className="truncate">{asset.name}</span>
                    <span className="shrink-0 text-xs text-amber">{stance.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {nfts.length > 4 ? <p className="mt-2 text-xs text-faint">{nfts.length - 4} more collectibles stay on the NFT desk. No sale history was checked.</p> : null}
        </section>
      ) : null}

      <div className="flex gap-2">
        <button type="button" className="btn btn-ghost" onClick={onRefresh}>
          Refresh
        </button>
        <Link to="/portfolio" className="btn btn-primary">
          Open holdings
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-ink/70 px-2 py-2">
      <dt className="text-faint">{label}</dt>
      <dd className="mt-1 font-mono text-fg">{value}</dd>
    </div>
  );
}
