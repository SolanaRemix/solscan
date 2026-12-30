import { createFileRoute } from "@tanstack/react-router";
import { ConnectPanel } from "@/components/solscan/connect-panel";
import { PortfolioBrowser, PortfolioSummary } from "@/components/solscan/portfolio-view";
import { Shell } from "@/components/solscan/shell";
import { useSession } from "@/components/solscan/store";
import { usePortfolio } from "@/components/solscan/use-portfolio";
import { useWallet } from "@/components/solscan/use-wallet";

export const Route = createFileRoute("/portfolio")({ component: PortfolioPage });

function PortfolioPage() {
  const wallet = useWallet().wallet;
  const manual = useSession((s) => s.manualAddress);
  const address = manual ?? wallet;
  const scan = usePortfolio(address);

  return (
    <Shell>
      <p className="kicker">Portfolio</p>
      <h1 className="mt-2 text-2xl font-semibold">Every asset from one read</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">Balances come from finalized Solana RPC. Prices come from Jupiter. Scores are calculated here.</p>
      {!address ? (
        <ConnectPanel />
      ) : (
        <>
          <PortfolioSummary report={scan.report} phase={scan.phase} error={scan.error} onRefresh={scan.refresh} now={scan.now} fetchedAt={scan.fetchedAt} preview={scan.preview} />
          {scan.report?.ok ? <PortfolioBrowser report={scan.report} now={scan.now} /> : null}
        </>
      )}
    </Shell>
  );
}
