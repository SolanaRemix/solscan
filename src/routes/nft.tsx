import { Link, createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/solscan/shell";
import { SearchForm } from "@/components/solscan/search";
import { TokenExperience } from "@/components/solscan/token-report";
import { useSession } from "@/components/solscan/store";
import { usePortfolio } from "@/components/solscan/use-portfolio";
import { useWallet } from "@/components/solscan/use-wallet";
import { nftStance } from "@/engine/scoring/quantum";

type Search = { q: string };

export const Route = createFileRoute("/nft")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    q: typeof search.q === "string" ? search.q.slice(0, 120) : "",
  }),
  component: NftPage,
});

function NftPage() {
  const { q } = Route.useSearch();
  const manual = useSession((s) => s.manualAddress);
  const { wallet } = useWallet();
  const address = manual ?? wallet;
  const scan = usePortfolio(address);
  const nfts = scan.report?.assets.filter((asset) => asset.kind === "nft") ?? [];

  return (
    <Shell>
      <p className="kicker">NFT intelligence</p>
      <h1 className="mt-2 text-2xl font-semibold">Keep, review, or avoid</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        A quote is not a completed sale. Compressed NFTs are not listed unless a Helius DAS key is configured, and none is configured here. Nothing is listed for sale.
      </p>
      {address && nfts.length ? (
        <section className="card mt-4 p-4">
          <h2 className="text-base font-semibold">In this wallet</h2>
          <ul className="mt-3 grid gap-3">
            {nfts.slice(0, 12).map((asset) => {
              const stance = nftStance(asset);
              return (
                <li key={asset.mint}>
                  <Link to="/asset" search={{ mint: asset.mint }} className="block">
                    <span className="text-sm font-medium">{asset.name}</span>
                    <span className="mt-1 block text-xs text-amber">{stance.label}</span>
                    <span className="mt-1 block text-xs text-faint">{stance.reason}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {nfts.length > 12 ? <p className="mt-2 text-xs text-faint">{nfts.length - 12} more supply-1 assets were found. Open one from Portfolio.</p> : null}
        </section>
      ) : address ? (
        <p className="mt-4 text-sm text-muted">{scan.phase === "loading" ? "Looking for supply-1 assets…" : "No supply-1 assets in the analyzed set."}</p>
      ) : (
        <p className="mt-4 text-sm text-muted">Connect a wallet or paste an address on Overview to list holdings. You can still inspect one mint below.</p>
      )}
      <div className="mt-4">
        <SearchForm initial={q} to="/nft" placeholder="NFT mint address" />
      </div>
      <div className="mt-4">
        <TokenExperience query={q} mode="nft" />
      </div>
    </Shell>
  );
}
