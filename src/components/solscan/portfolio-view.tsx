import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import type { AssetRecord, PortfolioPreview, PortfolioReport } from "@/engine/types";
import { Gauge } from "./gauge";
import { money, short, signedPct, unitPrice } from "./format";
import { TokenIcon } from "./token-icon";
import { splitWealth } from "@/engine/scoring/wealth";

export function PortfolioSummary({
  report,
  phase,
  error,
  onRefresh,
  compact,
  now,
  fetchedAt,
  preview,
}: {
  report: PortfolioReport | null;
  phase: "idle" | "loading" | "ready" | "error";
  error: string | null;
  onRefresh: () => void;
  compact?: boolean;
  now?: number;
  fetchedAt?: number | null;
  preview?: PortfolioPreview | null;
}) {
  if (phase === "loading" && !report) {
    return (
      <section className="glass mt-5 p-5">
        <p className="kicker scan-dot">Scanning</p>
        <h2 className="mt-2 text-xl font-semibold">Reading the wallet</h2>
        {preview?.ok ? (
          <p className="mt-2 text-sm text-muted">
            Discovered {preview.discovered} assets ({preview.splMints} SPL, {preview.token2022Mints} Token-2022). Pricing and security analysis are still running.
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted">SOL balance, SPL and Token-2022 accounts, then logos, prices, and the SOLSCAN score. Nothing is signed.</p>
        )}
        {preview?.error ? <p className="mt-2 text-sm text-amber">{preview.error}</p> : null}
      </section>
    );
  }
  if ((phase === "error" || report?.ok === false) && !report?.assets.length) {
    return (
      <section className="glass mt-5 p-5">
        <p className="kicker">Scan interrupted</p>
        <h2 className="mt-2 text-xl font-semibold">The portfolio could not be read</h2>
        <p className="mt-2 text-sm text-amber">{error ?? report?.error ?? "RPC or market data failed."}</p>
        <button type="button" className="btn btn-primary mt-4" onClick={onRefresh}>
          Retry scan
        </button>
      </section>
    );
  }
  if (!report) return null;
  const score = report.portfolioScore;
  const wealth = splitWealth(report.assets);
  const shown = compact ? report.assets.slice(0, 6) : report.assets;
  const threats = report.assets.flatMap((asset) => asset.findings.filter((finding) => finding.severity === "CRITICAL" || finding.severity === "HIGH").map((finding) => ({ asset, finding }))).slice(0, 4);
  return (
    <div className="mt-5 grid gap-4">
      <section className="glass p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="kicker">Priced tokens</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-cyan">{wealth.tokenUsd == null ? "—" : money(wealth.tokenUsd)}</p>
            <p className="mt-1 text-sm text-muted">
              {wealth.changeReliable ? `24h ${signedPct(wealth.change24hPct)}` : "24h change withheld until priced token coverage is reliable"}
            </p>
            <p className="mt-1 text-xs text-faint">
              Cross-checked {money(wealth.confirmedUsd)}. Low confidence {money(wealth.estimatedUsd)}.
              {wealth.nftCount ? ` NFT quotes ${money(wealth.nftQuotedUsd)} are excluded.` : " NFT quotes are not in this figure."}
            </p>
            <p className="mt-2 text-sm text-muted">{score.classification}</p>
          </div>
          <Gauge value={score.value} label={score.status === "incomplete" ? "Incomplete" : score.status === "empty" ? "Empty" : "Security"} />
        </div>
        <p className="mt-1 text-xs text-faint">Confidence {Math.round(score.confidence * 100)}% · coverage {Math.round(score.coverage * 100)}%. A score is not a guarantee.</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Metric label="Discovered" value={String(report.coverage.discovered)} />
          <Metric label="Analyzed" value={String(report.coverage.analyzed)} />
          <Metric label="Remaining" value={String(report.coverage.remaining)} />
          <Metric label="Unpriced" value={String(report.coverage.unpriced)} tone={report.coverage.unpriced ? "text-amber" : "text-fg"} />
          <Metric label="Unsupported" value={String(report.coverage.unsupported)} />
          <Metric label="Failed" value={String(report.coverage.failed.length)} tone={report.coverage.failed.length ? "text-ember" : "text-fg"} />
        </div>
        <Freshness report={report} now={now ?? Date.now()} fetchedAt={fetchedAt ?? null} />
        <div className="mt-4 flex gap-2">
          <button type="button" className="btn btn-ghost" onClick={onRefresh}>
            Refresh
          </button>
          {compact ? (
            <Link to="/portfolio" className="btn btn-primary">
              Full portfolio
            </Link>
          ) : null}
        </div>
      </section>
      <section className="card p-4">
        <h2 className="text-base font-semibold">Threat alerts</h2>
        {threats.length ? (
          <ul className="mt-3 grid gap-2">
            {threats.map(({ asset, finding }) => (
              <li key={`${asset.mint}-${finding.id}`}>
                <Link to="/asset" search={{ mint: asset.mint }} className="block text-sm">
                  <span className={finding.severity === "CRITICAL" ? "font-semibold text-ember" : "font-semibold text-amber"}>{finding.severity}</span>
                  <span className="text-muted"> · {asset.symbol} · {finding.evidence}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No critical or high findings in the analyzed set. Unknown is not the same as safe.</p>
        )}
      </section>
      {score.status === "incomplete" ? (
        <p className="rounded-2xl border border-amber/40 bg-ink px-3 py-3 text-sm text-amber">INCOMPLETE ANALYSIS. Missing evidence is unknown, not safe.</p>
      ) : null}
      <AssetList assets={shown} />
      {compact && report.assets.length > shown.length ? (
        <Link to="/portfolio" className="text-sm text-cyan">
          {report.assets.length - shown.length} more analyzed assets
        </Link>
      ) : null}
      {report.remaining.length ? (
        <section className="card p-4">
          <h2 className="text-base font-semibold">Not analyzed this pass</h2>
          <p className="mt-1 text-sm text-muted">These mints were discovered and left visible. They are not scored and they are not treated as safe.</p>
          <ul className="mt-3 grid gap-1">
            {report.remaining.slice(0, 8).map((item) => (
              <li key={item.mint} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-mono text-muted">{short(item.mint, 6, 6)}</span>
                <span className="text-faint">{item.reason === "price-sample-cap" ? "Outside price sample" : "Analysis cap"}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {!compact ? <WalletCard report={report} /> : null}
      {report.hiddenZeroAccounts > 0 ? (
        <p className="text-xs text-faint">
          {report.hiddenZeroAccounts} zero-balance token accounts are hidden from holdings. They stay available in wallet forensics.
        </p>
      ) : null}
      {report.coverage.failed.length ? (
        <ul className="grid gap-1 text-xs text-amber">
          {report.coverage.failed.map((item) => (
            <li key={item.name}>
              {item.name}: {item.detail}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function PortfolioBrowser({ report }: { report: PortfolioReport }) {
  const [filter, setFilter] = useState<"all" | "review" | "alerts" | "nft" | "unpriced">("all");
  const [page, setPage] = useState(0);
  const filtered = useMemo(() => {
    return report.assets.filter((asset) => {
      if (filter === "review") return asset.score.value == null || asset.score.value < 75 || asset.alerts.high + asset.alerts.critical + asset.alerts.medium > 0;
      if (filter === "alerts") return asset.alerts.critical + asset.alerts.high > 0;
      if (filter === "nft") return asset.kind === "nft";
      if (filter === "unpriced") return asset.valueUsd == null;
      return true;
    });
  }, [filter, report.assets]);
  const size = 8;
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const safePage = Math.min(page, pages - 1);
  const slice = filtered.slice(safePage * size, safePage * size + size);
  return (
    <div className="mt-4">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(
          [
            ["all", "All"],
            ["review", "Review"],
            ["alerts", "Alerts"],
            ["nft", "NFTs"],
            ["unpriced", "Unpriced"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={filter === id ? "btn btn-primary shrink-0" : "btn btn-ghost shrink-0"}
            onClick={() => {
              setFilter(id);
              setPage(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <AssetList assets={slice} />
      {filtered.length === 0 ? <p className="mt-3 text-sm text-muted">Nothing in this filter.</p> : null}
      {pages > 1 ? (
        <div className="mt-3 flex items-center justify-between">
          <button type="button" className="btn btn-ghost" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
            Previous
          </button>
          <span className="font-mono text-xs text-faint">
            {safePage + 1} / {pages}
          </span>
          <button type="button" className="btn btn-ghost" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
}

function AssetList({ assets }: { assets: AssetRecord[] }) {
  if (!assets.length) return <p className="text-sm text-muted">No assets in this view.</p>;
  return (
    <ul className="grid gap-3">
      {assets.map((asset) => (
        <li key={asset.mint}>
          <Link to="/asset" search={{ mint: asset.mint }} className="glass flex gap-3 p-3">
            <TokenIcon src={asset.icon} symbol={asset.symbol} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold">{asset.name}</span>
                <span className="shrink-0 font-mono text-sm">{asset.valueUsd == null ? "UNPRICED" : money(asset.valueUsd)}</span>
              </span>
              <span className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted">
                <span className="truncate">
                  {asset.symbol} · {asset.balanceUi ?? "—"}
                </span>
                <span>{asset.valueUsd == null ? "UNPRICED" : unitPrice(asset.price.usd)}</span>
              </span>
              <span className="mt-1 flex items-center justify-between gap-2 text-xs text-faint">
                <span>{asset.price.freshness === "live" && asset.price.change24h != null ? `24h ${signedPct(asset.price.change24h)}` : "24h withheld"}</span>
                <AlertDot asset={asset} />
              </span>
              <span className="mt-2 flex items-center justify-between gap-2">
                <ScorePill asset={asset} />
                <span className="text-xs text-muted">{asset.score.classification}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ScorePill({ asset }: { asset: AssetRecord }) {
  const value = asset.score.value;
  const tone = value == null ? "text-faint" : value >= 75 ? "text-good" : value >= 50 ? "text-amber" : "text-ember";
  return <span className={`font-mono text-xs ${tone}`}>{value == null ? "INCOMPLETE" : value}</span>;
}

function AlertDot({ asset }: { asset: AssetRecord }) {
  if (asset.alerts.critical > 0) return <span className="text-xs font-semibold text-ember">Critical</span>;
  if (asset.alerts.high > 0) return <span className="text-xs font-semibold text-ember">High</span>;
  if (asset.alerts.medium > 0) return <span className="text-xs text-amber">Review</span>;
  if (asset.price.freshness === "unpriced") return <span className="text-xs text-faint">Unpriced</span>;
  return <span className="text-xs text-good">Clear</span>;
}

function Metric({ label, value, tone = "text-fg" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-ink/80 px-2 py-2">
      <div className="text-xs text-faint">{label}</div>
      <div className={`font-mono text-lg ${tone}`}>{value}</div>
    </div>
  );
}

function Freshness({ report, now, fetchedAt }: { report: PortfolioReport; now: number; fetchedAt: number | null }) {
  const next = fetchedAt == null ? null : Math.max(0, Math.ceil((fetchedAt + 60_000 - now) / 1000));
  const priceAge = report.timing.priceObservedAt ? ageSeconds(report.timing.priceObservedAt, now) : null;
  const metaAge = report.timing.metadataObservedAt ? ageSeconds(report.timing.metadataObservedAt, now) : null;
  return (
    <dl className="mt-4 grid gap-1 text-xs text-faint sm:grid-cols-2">
      <Row label="Last scan" value={new Date(report.checkedAt).toLocaleTimeString()} />
      <Row label="Slot" value={report.slot == null ? "UNKNOWN" : String(report.slot)} />
      <Row label="Price age" value={priceAge == null ? "UNKNOWN" : `${priceAge}s`} />
      <Row label="Metadata age" value={metaAge == null ? "UNKNOWN" : `${metaAge}s`} />
      <Row label="RPC" value={report.timing.rpcStatus} />
      <Row label="Next refresh" value={next == null ? "—" : `${next}s`} />
      <Row label="Scan duration" value={`${Math.round(report.timing.durationMs / 100) / 10}s`} />
      <Row label="Security" value={report.portfolioScore.status} />
    </dl>
  );
}

function ageSeconds(iso: string, now: number) {
  const delta = now - new Date(iso).getTime();
  if (!Number.isFinite(delta)) return null;
  return Math.max(0, Math.round(delta / 1000));
}

function WalletCard({ report }: { report: PortfolioReport }) {
  const wallet = report.wallet;
  return (
    <section className="card p-4">
      <h2 className="text-base font-semibold">Wallet intelligence</h2>
      <p className="mt-1 break-all font-mono text-xs text-muted">{report.address}</p>
      <dl className="mt-3 grid gap-2 text-sm">
        <Row label="Age estimate" value={wallet.ageEstimate} />
        <Row label="Sample" value={`${wallet.sampleSize} signatures, ${wallet.failedInSample} failed`} />
        <Row label="Concentration" value={wallet.concentration} />
        <Row label="Denylist" value={wallet.maliciousExposure} />
        <Row label="Programs" value={wallet.programsObserved.length ? wallet.programsObserved.map((item) => short(item, 4, 4)).join(", ") : "None outside the common set in this sample."} />
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-faint">{wallet.programNote}</p>
      <p className="mt-1 text-xs leading-relaxed text-faint">{wallet.ownershipNote}</p>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-faint">{label}</dt>
      <dd className="text-sm text-fg">{value}</dd>
    </div>
  );
}

export function AssetInvestigation({ asset }: { asset: AssetRecord }) {
  const [copied, setCopied] = useState(false);
  const actionable = asset.findings.filter((row) => row.severity !== "INFORMATIONAL");
  const notes = asset.findings.filter((row) => row.severity === "INFORMATIONAL");
  async function copyMint() {
    try {
      await navigator.clipboard.writeText(asset.mint);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="grid gap-4">
      <section className="glass p-4">
        <div className="flex gap-3">
          <TokenIcon src={asset.icon} symbol={asset.symbol} />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold">{asset.name}</h1>
            <p className="text-sm text-muted">
              {asset.symbol} · {asset.kind === "native" ? "Native SOL" : asset.program}
            </p>
          </div>
        </div>
        <p className="mt-4 font-mono text-3xl">{asset.valueUsd == null ? "UNPRICED" : money(asset.valueUsd)}</p>
        <p className="mt-1 text-sm text-muted">
          {asset.balanceUi ?? "Balance not in this scan"} · {asset.price.freshness === "unpriced" ? "UNPRICED" : unitPrice(asset.price.usd)} · {signedPct(asset.price.change24h)}
        </p>
        <p className="mt-1 text-xs text-faint">
          Price source {asset.price.source}
          {asset.price.blockId != null ? ` · block ${asset.price.blockId}` : ""} · {asset.price.freshness} · {asset.price.observedAt}
        </p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Gauge value={asset.score.value} label="Score" />
          <div className="text-sm text-muted">
            <p className="text-base font-semibold text-fg">{asset.score.classification}</p>
            <p>Confidence {Math.round(asset.score.confidence * 100)}%</p>
            <p>Data coverage {Math.round(asset.score.coverage * 100)}%</p>
            <p className="mt-2 text-xs text-faint">SOLSCAN score. Not a Jupiter organic score and not a promise of safety.</p>
          </div>
        </div>
      </section>

      <section className="card p-4">
        <h2 className="text-base font-semibold">Identity</h2>
        <p className="mt-2 break-all font-mono text-xs">{asset.mint}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {asset.kind !== "native" ? (
            <button type="button" className="btn btn-ghost" onClick={() => void copyMint()}>
              {copied ? "Copied" : "Copy mint address"}
            </button>
          ) : null}
          {asset.kind !== "native" ? (
            <a className="btn btn-ghost" href={`https://explorer.solana.com/address/${asset.mint}`} target="_blank" rel="noreferrer">
              Solana Explorer
            </a>
          ) : (
            <a className="btn btn-ghost" href="https://explorer.solana.com/address/So11111111111111111111111111111111111111112" target="_blank" rel="noreferrer">
              Wrapped SOL mint
            </a>
          )}
          {asset.kind !== "native" ? (
            <Link to="/scan" search={{ q: asset.mint }} className="btn btn-primary">
              Full investigation
            </Link>
          ) : null}
        </div>
        <dl className="mt-4 grid gap-2 text-sm">
          <Row label="Supply" value={asset.chain?.supplyUi ?? "UNKNOWN"} />
          <Row label="Mint authority" value={labelAuthority(asset.chain?.mintAuthority)} />
          <Row label="Freeze authority" value={labelAuthority(asset.chain?.freezeAuthority)} />
          <Row label="Holders" value={asset.metadata.holderCount == null ? "UNKNOWN" : asset.metadata.holderCount.toLocaleString()} />
          <Row label="Top-holder share" value={asset.metadata.topHoldersPct == null ? "UNKNOWN" : `${asset.metadata.topHoldersPct.toFixed(1)}%`} />
          <Row label="Reported liquidity" value={asset.metadata.liquidityUsd == null ? "UNKNOWN" : money(asset.metadata.liquidityUsd)} />
          <Row label="Creator wallet" value={asset.metadata.devAddress ?? "UNKNOWN"} />
          <Row label="Metadata" value={`${asset.metadata.status} · ${asset.metadata.source}`} />
        </dl>
      </section>

      <section className="card p-4">
        <h2 className="text-base font-semibold">Score breakdown</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {asset.score.breakdown.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm">
              <span>{row.label}</span>
              <span className="font-mono text-muted">{row.status === "unknown" || row.score == null ? "UNKNOWN" : row.score}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-4">
        <h2 className="text-base font-semibold">Evidence</h2>
        <ul className="mt-3 grid gap-3">
          {actionable.length === 0 ? <li className="text-sm text-muted">No elevated findings in the data that was retrieved. Unknown categories stay unknown.</li> : null}
          {actionable.map((row) => (
            <li key={row.id} className="rounded-2xl border border-line px-3 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{titleFor(row.id)}</span>
                <span className={row.severity === "LOW" ? "text-xs text-muted" : "text-xs font-semibold text-ember"}>{row.severity}</span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted">{row.evidence}</p>
              <p className="mt-2 text-xs text-faint">
                {row.source} · confidence {Math.round(row.confidence * 100)}% · {row.action}
              </p>
            </li>
          ))}
        </ul>
        {notes.length ? (
          <ul className="mt-3 grid gap-2">
            {notes.map((row) => (
              <li key={row.id} className="text-xs leading-relaxed text-faint">
                {row.evidence}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

function labelAuthority(value: string | null | undefined) {
  if (value === undefined) return "UNKNOWN";
  if (value === null) return "Revoked";
  return value;
}

function titleFor(id: string) {
  const titles: Record<string, string> = {
    "mint-authority-active": "MINT AUTHORITY ACTIVE",
    "freeze-authority-active": "FREEZE AUTHORITY ACTIVE",
    "holders-extreme": "EXTREME HOLDER CONCENTRATION",
    "holders-high": "EXTREME HOLDER CONCENTRATION",
    "creator-repeat": "SUSPICIOUS CREATOR HISTORY",
    "liquidity-low": "LOW OR UNVERIFIED LIQUIDITY",
    "rug-pattern": "POSSIBLE RUG-PULL PATTERN",
    "wash-pattern": "POTENTIAL WASH TRADING",
    "abnormal-move": "ABNORMAL TRADING ACTIVITY",
    "meta-missing": "UNTRUSTED METADATA",
    "threat-denylist": "KNOWN MALICIOUS WALLET ASSOCIATION",
    "authority-issuer": "ISSUER AUTHORITY",
  };
  return titles[id] ?? id.replaceAll("-", " ").toUpperCase();
}
