import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AssetInvestigation } from "@/components/solscan/portfolio-view";
import { Shell } from "@/components/solscan/shell";
import { peekAsset } from "@/components/solscan/use-portfolio";
import { useSession } from "@/components/solscan/store";
import { useWallet } from "@/components/solscan/use-wallet";
import type { AssetRecord } from "@/engine/types";
import { fetchMintActivity, inspectMint } from "@/lib/solana/api";
import type { MintActivity } from "@/lib/solana/types";
import { short, when } from "@/components/solscan/format";

type Search = { mint: string };

export const Route = createFileRoute("/asset")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    mint: typeof search.mint === "string" ? search.mint.slice(0, 50) : "",
  }),
  component: AssetPage,
});

function AssetPage() {
  const { mint } = Route.useSearch();
  const manual = useSession((s) => s.manualAddress);
  const { wallet } = useWallet();
  const owner = manual ?? wallet;
  const [asset, setAsset] = useState<AssetRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<MintActivity | null>(null);

  useEffect(() => {
    if (!mint || mint === "SOL") return;
    let cancel = false;
    const cached = peekAsset(owner, mint);
    if (cached) {
      setAsset(cached);
      setError(null);
    } else {
      setAsset(null);
      void inspectMint({ data: { mint } })
        .then((result) => {
          if (cancel) return;
          if ("score" in result) setAsset(result);
          else setError(result.error);
        })
        .catch((err: unknown) => {
          if (!cancel) setError(err instanceof Error ? err.message : "Could not read this mint.");
        });
    }
    void fetchMintActivity({ data: { mint } })
      .then((rows) => {
        if (!cancel) setHistory(rows);
      })
      .catch(() => {
        if (!cancel) setHistory(null);
      });
    return () => {
      cancel = true;
    };
  }, [mint, owner]);

  return (
    <Shell>
      <Link to="/portfolio" className="text-sm text-cyan">
        Back to portfolio
      </Link>
      {!mint ? <p className="mt-4 text-sm text-muted">Choose an asset from the portfolio.</p> : null}
      {mint === "SOL" && !asset ? <p className="mt-4 text-sm text-muted">Native SOL is scored inside a wallet scan.</p> : null}
      {error ? <p className="mt-4 text-sm text-amber">{error}</p> : null}
      {!asset && mint && mint !== "SOL" && !error ? <p className="mt-4 text-sm text-muted">Loading the mint from Solana and Jupiter…</p> : null}
      {asset ? <div className="mt-4"><AssetInvestigation asset={asset} /></div> : null}
      {history ? (
        <section className="card mt-4 p-4">
          <h2 className="text-base font-semibold">Recent mint transactions</h2>
          <p className="mt-1 text-xs text-faint">{history.note}</p>
          <ul className="mt-3 grid gap-2">
            {history.signatures.slice(0, 8).map((row) => (
              <li key={row.signature} className="flex items-center justify-between gap-3 text-sm">
                <a className="font-mono text-xs text-cyan" href={`https://explorer.solana.com/tx/${row.signature}`} target="_blank" rel="noreferrer">
                  {short(row.signature, 6, 6)}
                </a>
                <span className="text-xs text-muted">{row.err ? "Failed" : when(row.blockTime)}</span>
              </li>
            ))}
            {history.signatures.length === 0 ? <li className="text-sm text-muted">No signatures in the bounded window.</li> : null}
          </ul>
        </section>
      ) : null}
    </Shell>
  );
}
