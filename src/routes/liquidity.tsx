import { Link, createFileRoute } from "@tanstack/react-router";
import { ConnectPanel } from "@/components/solscan/connect-panel";
import { money } from "@/components/solscan/format";
import { Shell } from "@/components/solscan/shell";
import { useSession } from "@/components/solscan/store";
import { usePortfolio } from "@/components/solscan/use-portfolio";
import { useWallet } from "@/components/solscan/use-wallet";
import { readExit } from "@/engine/pricing/liquidity";

export const Route = createFileRoute("/liquidity")({ component: LiquidityPage });

function LiquidityPage() {
  const manual = useSession((state) => state.manualAddress);
  const wallet = useWallet().wallet;
  const address = manual ?? wallet;
  const scan = usePortfolio(address);
  const rows = (scan.report?.assets ?? [])
    .filter((asset) => asset.kind === "token")
    .map((asset) => ({ asset, exit: readExit({ kind: asset.kind, valueUsd: asset.valueUsd, liquidityUsd: asset.metadata.liquidityUsd }) }))
    .sort((a, b) => (b.asset.valueUsd ?? -1) - (a.asset.valueUsd ?? -1))
    .slice(0, 40);
  return (
    <Shell>
      <p className="kicker">Liquidity</p>
      <h1 className="mt-2 text-2xl font-semibold">Reported depth, not a lock</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Figures come from Jupiter's aggregated liquidity on the scan. Nothing here is labeled locked or burned unless a finding already says so from chain evidence.
      </p>
      {!address ? <ConnectPanel /> : null}
      {address && scan.phase === "loading" && !scan.report ? <p className="mt-4 text-sm text-muted">Reading pools after the wallet scan…</p> : null}
      {scan.error ? <p className="mt-3 text-sm text-amber">{scan.error}</p> : null}
      <ul className="mt-4 grid gap-2">
        {rows.map(({ asset, exit }) => (
          <li key={asset.mint}>
            <Link to="/asset" search={{ mint: asset.mint }} className="card block p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{asset.symbol}</span>
                <span className={exit.label === "THIN EXIT" || exit.label === "SIZE VS POOL" ? "font-mono text-xs text-amber" : "font-mono text-xs text-cyan"}>{exit.label}</span>
              </div>
              <p className="mt-1 text-sm text-muted">
                Position {asset.valueUsd == null ? "unpriced" : money(asset.valueUsd)} · reported liquidity {exit.liquidityUsd == null ? "unknown" : money(exit.liquidityUsd)}
              </p>
              <p className="mt-1 text-xs text-faint">{exit.detail}</p>
            </Link>
          </li>
        ))}
      </ul>
      {address && scan.report && !rows.length ? <p className="mt-4 text-sm text-muted">No token rows in this scan.</p> : null}
    </Shell>
  );
}
