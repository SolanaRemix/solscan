import { createFileRoute } from "@tanstack/react-router";
import { ConnectPanel } from "@/components/solscan/connect-panel";
import { short } from "@/components/solscan/format";
import { PortfolioSummary } from "@/components/solscan/portfolio-view";
import { Shell } from "@/components/solscan/shell";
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
  const mode = manual ? "Read-only address" : walletName ? `Connected ${walletName}` : null;

  return (
    <Shell>
      <div className="flex items-center gap-3">
        <img src="/favicon.svg" alt="" width={44} height={44} className="size-11" />
        <div>
          <p className="kicker">SOLSCAN</p>
          <h1 className="text-2xl font-semibold leading-tight">Scan the wallet. See the risk.</h1>
        </div>
      </div>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
        Connect Jupiter, Phantom, or Solflare and the portfolio scan starts on its own. Prices are live. Scores stay independent. Missing data stays unknown.
      </p>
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
        <PortfolioSummary
          report={scan.report}
          phase={scan.phase}
          error={scan.error}
          onRefresh={scan.refresh}
          compact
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
