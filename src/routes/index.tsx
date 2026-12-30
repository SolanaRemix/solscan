import { createFileRoute } from "@tanstack/react-router";
import { ConnectPanel } from "@/components/solscan/connect-panel";
import { ago, money, short, signedPct } from "@/components/solscan/format";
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

  return (
    <Shell>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="kicker">Solana intelligence</p>
          <h1 className="text-2xl font-semibold leading-tight">Overview</h1>
        </div>
        <p className="max-w-40 text-right text-xs text-faint">Polled Jupiter prices. Never marked live.</p>
      </div>
      <section className="card mt-4 overflow-hidden p-3">
        <div className="flex gap-3 overflow-x-auto">
          {ticker.rows.map((row) => (
            <div key={row.mint} className="min-w-36 rounded-lg border border-line bg-ink px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-faint">{row.symbol}</p>
                <p className={row.status === "OFFLINE" ? "text-xs text-ember" : row.status === "STALE" ? "text-xs text-amber" : "text-xs text-muted"}>{row.status}</p>
              </div>
              <p className="mt-1 font-mono text-lg text-cyan">{row.usd == null ? "—" : money(row.usd)}</p>
              <p className="text-xs text-muted">
                {signedPct(row.change24h)} · {row.observedAt ? ago(row.observedAt) : "no timestamp"}
              </p>
            </div>
          ))}
          {!ticker.rows.length ? <p className="text-sm text-muted">{ticker.error ?? "Waiting for Jupiter…"}</p> : null}
        </div>
        <p className="mt-2 text-xs text-faint">SOL, WBTC, and WETH on Solana. Status is delayed, stale, or offline. Cached quotes are not a live tape.</p>
      </section>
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
