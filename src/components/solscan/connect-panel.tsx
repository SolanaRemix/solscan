import { useEffect, useState } from "react";
import { looksLikeAddress } from "./format";
import { useSession } from "./store";
import { mobileWalletLinks, useWallet } from "./use-wallet";

export function ConnectPanel() {
  const { ready, busy, error, connect, mobileStatus } = useWallet();
  const setManualAddress = useSession((s) => s.setManualAddress);
  const [draft, setDraft] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(false);
  const links = mobileWalletLinks();

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const apply = () => setNarrow(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  function submitAddress(event: React.FormEvent) {
    event.preventDefault();
    const next = draft.trim();
    if (!looksLikeAddress(next)) {
      setLocalError("Enter a Solana public address. SOLSCAN will only read it.");
      return;
    }
    setLocalError(null);
    setManualAddress(next);
  }

  return (
    <section className="glass mt-5 p-4">
      <p className="kicker">Wallet</p>
      <h2 className="mt-2 text-xl font-semibold">Connect, then the scan starts</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Jupiter, Phantom, Solflare, Backpack, and other Wallet Standard wallets. The scan is read-only. SOLSCAN never asks for a seed phrase and never signs unless you review a separate cleanup.
      </p>
      <button type="button" className="btn btn-primary mt-4 w-full" disabled={!ready || busy} onClick={() => connect()}>
        {busy ? "Waiting for approval…" : ready ? "Connect wallet" : "Starting wallet kit…"}
      </button>
      {error ? <p className="mt-3 text-sm text-amber">{error}</p> : null}
      {mobileStatus === "needs-project-id" ? (
        <p className="mt-3 text-sm leading-relaxed text-amber">
          Jupiter Mobile and WalletConnect QR need VITE_REOWN_PROJECT_ID on the host. Injected wallets still connect. No project ID was invented.
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted">WalletConnect QR is available for Jupiter Mobile, Phantom, and Solflare. Approval returns you to this screen.</p>
      )}
      {narrow && links.length ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {links.map((link) => (
            <a key={link.name} href={link.href} className="btn btn-ghost">
              {link.name}
            </a>
          ))}
        </div>
      ) : null}
      <form className="mt-5" onSubmit={submitAddress}>
        <label className="text-sm text-muted" htmlFor="public-address">
          Or scan a public address
        </label>
        <input
          id="public-address"
          className="field mt-2"
          value={draft}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Public key only"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="btn btn-ghost mt-3 w-full">
          Scan this address
        </button>
        {localError ? <p className="mt-2 text-sm text-amber">{localError}</p> : null}
      </form>
    </section>
  );
}
