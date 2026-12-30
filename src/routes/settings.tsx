import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/solscan/shell";
import { useSession } from "@/components/solscan/store";
import { FEE_WALLET, NETWORK_FEE_LAMPORTS, SERVICE_FEE_LAMPORTS } from "@/lib/solana/known";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

function SettingsPage() {
  const clearHistory = useSession((s) => s.clearHistory);
  const setManual = useSession((s) => s.setManualAddress);
  return (
    <Shell>
      <p className="kicker">Settings</p>
      <h1 className="mt-2 text-2xl font-semibold">What this app will and will not do</h1>
      <section className="card mt-4 p-4 text-sm leading-relaxed text-muted">
        <p>SOLSCAN reads public Solana data. Connecting a wallet is read-only until you separately approve a transaction.</p>
        <p className="mt-2">It will not ask for a seed phrase, private key, or password. It will not swap, sell, transfer, or close accounts by itself.</p>
        <p className="mt-2">This product is not the Solscan block explorer. Its score is not Jupiter's organic score.</p>
      </section>
      <section className="card mt-4 p-4 text-sm">
        <h2 className="font-semibold">Data sources</h2>
        <ul className="mt-2 grid gap-1 text-muted">
          <li>Primary: Solana JSON-RPC, finalized commitment, SPL Token and Token-2022.</li>
          <li>Secondary: Jupiter Token API V2 for names, icons, holders, and liquidity estimates.</li>
          <li>Secondary: Jupiter Price API V3 for USD prices. Missing prices stay UNPRICED.</li>
          <li>Token scanner still uses DexScreener and RugCheck as labeled external notes.</li>
          <li>Embedded threat denylist: empty. A miss is not safety.</li>
        </ul>
      </section>
      <section className="card mt-4 p-4 text-sm">
        <h2 className="font-semibold">More tools</h2>
        <div className="mt-3 grid gap-2">
          <Link to="/desk" className="btn btn-ghost justify-start">
            All desks
          </Link>
          <Link to="/sources" className="btn btn-ghost justify-start">
            Data sources
          </Link>
          <Link to="/liquidity" className="btn btn-ghost justify-start">
            Liquidity
          </Link>
          <Link to="/watch" className="btn btn-ghost justify-start">
            Watchlist
          </Link>
          <Link to="/scan" search={{ q: "" }} className="btn btn-ghost justify-start">
            Token scanner
          </Link>
          <Link to="/wallet" search={{ address: "" }} className="btn btn-ghost justify-start">
            Wallet forensics
          </Link>
          <Link to="/nft" search={{ q: "" }} className="btn btn-ghost justify-start">
            NFT desk
          </Link>
          <Link to="/radar" className="btn btn-ghost justify-start">
            Intelligence
          </Link>
          <Link to="/admin" className="btn btn-ghost justify-start">
            Operator status
          </Link>
        </div>
      </section>
      <section className="card mt-4 p-4 text-sm leading-relaxed text-muted">
        <h2 className="font-semibold text-fg">Install</h2>
        <p className="mt-2">SOLSCAN can be installed as a PWA from the browser share sheet or install prompt. That is not an App Store or Google Play listing. Store distribution needs a separate native package and review.</p>
        <p className="mt-2">
          Jupiter Mobile and WalletConnect QR use Reown only when VITE_REOWN_PROJECT_ID is set on the host.{" "}
          {import.meta.env.VITE_REOWN_PROJECT_ID ? "A project ID is configured." : "No project ID is configured, so injected wallets stay available and QR pairing stays off."}
        </p>
      </section>
      <section className="card mt-4 p-4 text-sm">
        <h2 className="font-semibold">Fees</h2>
        <p className="mt-2 text-muted">
          Service fee {SERVICE_FEE_LAMPORTS} lamports. Treasury {FEE_WALLET ?? "unset"}. Network fee estimate {NETWORK_FEE_LAMPORTS} lamports per signature. No hidden platform fee.
        </p>
      </section>
      <button
        type="button"
        className="btn btn-ghost mt-4"
        onClick={() => {
          clearHistory();
          setManual(null);
        }}
      >
        Clear scans saved in this browser
      </button>
    </Shell>
  );
}
