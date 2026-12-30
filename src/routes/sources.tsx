import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/solscan/shell";
import { useSession } from "@/components/solscan/store";
import { usePortfolio } from "@/components/solscan/use-portfolio";
import { useWallet } from "@/components/solscan/use-wallet";

export const Route = createFileRoute("/sources")({ component: SourcesPage });

type ProviderState = "CONNECTED" | "CACHED" | "DEGRADED" | "UNAVAILABLE" | "NOT CONFIGURED" | "NOT CHECKED";

function SourcesPage() {
  const manual = useSession((state) => state.manualAddress);
  const wallet = useWallet().wallet;
  const address = manual ?? wallet;
  const scan = usePortfolio(address);
  const report = scan.report;
  const rows: { name: string; state: ProviderState; note: string }[] = [
    {
      name: "Solana RPC",
      state: !report ? "NOT CHECKED" : report.timing.rpcStatus === "ok" ? "CONNECTED" : report.timing.rpcStatus === "down" ? "UNAVAILABLE" : "DEGRADED",
      note: "Finalized JSON-RPC for balances and mints. Polled, not a websocket.",
    },
    provider(report, "Jupiter Token API V2", "Names, icons, holder notes, and aggregated liquidity. Organic score is discarded."),
    provider(report, "Jupiter Price API V3", "USD quotes. A single quote stays low confidence until DexScreener agrees."),
    provider(report, "DexScreener", "Cross-check for up to six holdings, plus one mint when you open it alone."),
    { name: "Birdeye", state: "NOT CONFIGURED", note: "No API key on this host." },
    { name: "Helius DAS", state: "NOT CONFIGURED", note: "Compressed NFTs are not indexed." },
    provider(report, "GeckoTerminal", "Public token price. Called only when DexScreener returns nothing for a checked mint."),
    { name: "Tensor / Magic Eden", state: "NOT CONFIGURED", note: "No sale feed. NFT floors are not invented." },
    {
      name: "Jupiter Mobile / Reown",
      state: import.meta.env.VITE_REOWN_PROJECT_ID ? "CONNECTED" : "NOT CONFIGURED",
      note: import.meta.env.VITE_REOWN_PROJECT_ID ? "Project ID is present. Pairing was not proven on a phone." : "No project ID. Injected wallets still connect.",
    },
    {
      name: "Scan cache",
      state: "CACHED",
      note: "The last scan for this tab is reused for 60 seconds so a page change does not rescan. It is not a shared database and it is not labeled live.",
    },
  ];
  return (
    <Shell>
      <p className="kicker">Diagnostics</p>
      <h1 className="mt-2 text-2xl font-semibold">Data sources</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        {address ? "States below are from the latest scan of the current address." : "Connect or paste a wallet to see which providers answered. Static rows stay honest either way."}
      </p>
      {scan.error ? <p className="mt-3 text-sm text-amber">{scan.error}</p> : null}
      <ul className="mt-4 grid gap-2">
        {rows.map((row) => (
          <li key={row.name} className="card p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold">{row.name}</p>
              <span className={tone(row.state)}>{row.state}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{row.note}</p>
          </li>
        ))}
      </ul>
      {report?.coverage.failed.length ? (
        <ul className="mt-3 grid gap-1 text-sm text-amber">
          {report.coverage.failed.map((item) => (
            <li key={item.name}>
              {item.name}: {item.detail}
            </li>
          ))}
        </ul>
      ) : null}
    </Shell>
  );
}

function provider(
  report: { sources: { name: string; status: "ok" | "unavailable"; detail?: string }[] } | null,
  name: string,
  note: string,
): { name: string; state: ProviderState; note: string } {
  const hit = report?.sources.find((source) => source.name === name);
  if (!report) return { name, state: "NOT CHECKED", note };
  if (!hit) return { name, state: "NOT CHECKED", note: `${note} This scan did not record a call.` };
  return {
    name,
    state: hit.status === "ok" ? "CONNECTED" : "UNAVAILABLE",
    note: hit.detail ? `${note} ${hit.detail}` : note,
  };
}

function tone(state: ProviderState) {
  if (state === "UNAVAILABLE" || state === "DEGRADED") return "font-mono text-xs text-ember";
  if (state === "NOT CONFIGURED" || state === "NOT CHECKED") return "font-mono text-xs text-amber";
  return "font-mono text-xs text-cyan";
}
