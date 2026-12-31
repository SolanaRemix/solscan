import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signCloseTransaction } from "@/components/solscan/cleanup";
import { short, sol, when } from "@/components/solscan/format";
import { SearchForm } from "@/components/solscan/search";
import { Shell } from "@/components/solscan/shell";
import { useSession } from "@/components/solscan/store";
import { useWallet } from "@/components/solscan/use-wallet";
import { fetchWallet, prepareCleanup, submitCleanup } from "@/lib/solana/api";
import { NETWORK_FEE_LAMPORTS, SERVICE_FEE_LAMPORTS } from "@/lib/solana/known";
import type { CleanupPlan, WalletReport } from "@/lib/solana/types";

type Search = { address: string };

export const Route = createFileRoute("/wallet")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    address: typeof search.address === "string" ? search.address.slice(0, 50) : "",
  }),
  component: WalletPage,
});

function WalletPage() {
  const { address } = Route.useSearch();
  const { wallet, signTransaction } = useWallet();
  const remember = useSession((s) => s.remember);
  const [report, setReport] = useState<WalletReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [plan, setPlan] = useState<CleanupPlan | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (!address) {
      setReport(null);
      return;
    }
    let dead = false;
    setReport(null);
    setSelected([]);
    setPlan(null);
    setResult(null);
    setLoading(true);
    setError(null);
    void fetchWallet({ data: { address } })
      .then((data) => {
        if (dead || data.address !== address) return;
        setReport(data);
        setSelected(data.emptyAccounts.map((row) => row.pubkey));
        if (data.ok) {
          remember({
            address: data.address,
            kind: "wallet",
            label: short(data.address, 4, 4),
            score: null,
            band: "Wallet",
            at: Date.now(),
          });
        }
      })
      .catch((err: unknown) => {
        if (!dead) setError(err instanceof Error ? err.message : "Wallet scan failed");
      })
      .finally(() => {
        if (!dead) setLoading(false);
      });
    return () => {
      dead = true;
    };
  }, [address, remember]);

  async function preview() {
    if (!report) return;
    setPreviewing(true);
    setResult(null);
    try {
      const next = await prepareCleanup({ data: { owner: report.address, accounts: selected } });
      setPlan(next);
    } catch (err) {
      setPlan(null);
      setResult(err instanceof Error ? err.message : "Preview failed");
    } finally {
      setPreviewing(false);
    }
  }

  async function signAndSend() {
    if (!plan?.blockhash || !signTransaction || !report) return;
    if (wallet !== report.address) {
      setResult("Connect the wallet that owns these accounts. SOLSCAN will not ask a different wallet to sign.");
      return;
    }
    setSubmitting(true);
    setResult(null);
    try {
      const tx = await signCloseTransaction({
        owner: report.address,
        blockhash: plan.blockhash,
        accounts: plan.accounts,
        signTransaction,
      });
      const sent = await submitCleanup({ data: { tx } });
      if (!sent.ok) setResult(sent.error ?? "The transaction was not confirmed.");
      else setResult(`Confirmed (${sent.confirmation}). Signature ${sent.signature}`);
    } catch (err) {
      setResult(err instanceof Error ? err.message : "Signing was cancelled or failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Shell>
      <p className="kicker">Wallet forensics</p>
      <h1 className="mt-2 text-2xl font-semibold">Public wallet profile</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Read-only until you explicitly preview and sign a close. SOLSCAN never holds keys and never sells tokens.
      </p>
      <div className="mt-4">
        <SearchForm initial={address} to="/wallet" placeholder="Wallet address" param="address" />
      </div>
      {wallet ? (
        <Link to="/wallet" search={{ address: wallet }} className="mt-3 inline-flex text-sm text-cyan">
          Scan connected wallet
        </Link>
      ) : null}

      {loading ? <p className="mt-4 text-sm text-cyan">Reading balance, token accounts, and a short signature window…</p> : null}
      {error ? <p className="mt-4 text-sm text-ember">{error}</p> : null}

      {report && report.address === address ? (
        <div className="mt-4 flex flex-col gap-4">
          {!report.ok ? <p className="text-sm text-ember">{report.error} No fake balance was substituted.</p> : null}
          <section className="grid gap-3 sm:grid-cols-3">
            <Stat label="SOL" value={report.sol == null ? "UNKNOWN" : report.sol.toFixed(4)} />
            <Stat label="Token accounts" value={report.tokenAccountCount == null ? "UNKNOWN" : String(report.tokenAccountCount)} />
            <Stat label="Empty accounts" value={String(report.emptyCount)} />
          </section>
          <section className="card p-4 text-sm text-muted">
            <p>{report.historyNote}</p>
            <p className="mt-2">Program-level exposure: UNKNOWN. Inner instructions were not decoded.</p>
            {report.accountOwner ? <p className="mt-2 break-all">Account owner: {report.accountOwner}</p> : null}
          </section>

          <section className="card p-4">
            <h2 className="text-base font-semibold">Recommendations</h2>
            <ul className="mt-3 grid gap-2">
              {report.recommendations.map((item) => (
                <li key={item.id} className="rounded-xl border border-line px-3 py-3">
                  <div className="text-sm font-semibold">{item.title}</div>
                  <p className="mt-1 text-sm text-muted">{item.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="text-base font-semibold">Holdings sample</h2>
            <p className="mt-1 text-xs text-faint">
              Largest {report.holdings.length} of {report.nonZeroCount ?? "unknown"} non-zero accounts.
              {report.holdingsTruncated ? " The rest were not authority-checked." : ""}
            </p>
            <ul className="mt-3 grid gap-2">
              {report.holdings.map((row) => (
                <li key={row.mint} className="flex items-center justify-between gap-3 text-sm">
                  <Link to="/scan" search={{ q: row.mint }} className="min-w-0">
                    <span className="block font-mono text-xs text-cyan">{short(row.mint, 6, 6)}</span>
                    <span className="text-xs text-faint">
                      {row.recognized ? "recognized" : "unlisted"} · mint {row.mintAuthority === undefined ? "UNKNOWN" : row.mintAuthority ? "active" : "revoked"} · freeze{" "}
                      {row.freezeAuthority === undefined ? "UNKNOWN" : row.freezeAuthority ? "active" : "revoked"}
                    </span>
                  </Link>
                  <span className="font-mono text-xs">{row.uiAmount ?? "amount unknown"}</span>
                </li>
              ))}
              {report.holdings.length === 0 ? <li className="text-sm text-muted">No non-zero holdings in the response.</li> : null}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="text-base font-semibold">Recent signatures</h2>
            <ul className="mt-3 grid gap-2">
              {report.signatures.slice(0, 8).map((sig) => (
                <li key={sig.signature} className="flex justify-between gap-3 text-xs">
                  <a className="truncate font-mono text-cyan" href={`https://explorer.solana.com/tx/${sig.signature}`} target="_blank" rel="noreferrer">
                    {short(sig.signature, 8, 6)}
                  </a>
                  <span className="text-faint">{sig.err ? "failed" : when(sig.blockTime)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="text-base font-semibold">Optional rent cleanup</h2>
            <p className="mt-2 text-sm text-muted">
              {report.emptyCount} empty account(s). Estimated recoverable rent {sol(report.recoverableLamports)} SOL.
              {report.emptyTruncated ? " Showing the first 40. Re-scan after those close to see the rest." : ""}
            </p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>Network fee estimate: {sol(NETWORK_FEE_LAMPORTS)} SOL</div>
              <div>SOLSCAN service fee: {sol(SERVICE_FEE_LAMPORTS)} SOL</div>
              <div>Fee wallet: not configured</div>
              <div>Net if the estimate holds: {sol(report.recoverableLamports - NETWORK_FEE_LAMPORTS)} SOL</div>
            </dl>
            <ul className="mt-3 grid max-h-64 gap-2 overflow-auto">
              {report.emptyAccounts.map((row) => (
                <li key={row.pubkey} className="flex items-center gap-3 text-xs">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={selected.includes(row.pubkey)}
                    onChange={() =>
                      setSelected((current) =>
                        current.includes(row.pubkey) ? current.filter((id) => id !== row.pubkey) : [...current, row.pubkey].slice(0, 12),
                      )
                    }
                  />
                  <span className="font-mono">{short(row.pubkey, 6, 6)}</span>
                  <span className="ml-auto text-muted">{sol(row.lamports)} SOL</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-faint">At most 12 accounts per signature. Service fee is zero until a treasury exists.</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn btn-ghost" disabled={!selected.length || previewing} onClick={() => void preview()}>
                {previewing ? "Simulating…" : "Preview transaction"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!plan?.simulation?.ok || submitting || wallet !== report.address}
                onClick={() => void signAndSend()}
              >
                {submitting ? "Waiting for wallet…" : "Sign and submit"}
              </button>
            </div>
            {wallet !== report.address ? (
              <p className="mt-2 text-xs text-amber">Signing stays disabled until the connected wallet matches this address.</p>
            ) : null}
            {plan ? (
              <div className="mt-3 rounded-xl border border-line bg-ink p-3 text-sm">
                <p>{plan.simulation?.ok ? "Simulation succeeded." : "Simulation did not succeed."}</p>
                <p className="mt-1 text-muted">
                  Close {plan.accounts.length} account(s). Recover {sol(plan.recoverableLamports)} SOL. Service fee {sol(plan.serviceFeeLamports)} SOL. Estimated network fee {sol(plan.networkFeeLamports)} SOL. Estimated net {sol(plan.netLamports)} SOL.
                </p>
                {plan.error ? <p className="mt-1 text-ember">{plan.error}</p> : null}
                {plan.rejected.length ? (
                  <ul className="mt-2 text-xs text-faint">
                    {plan.rejected.map((row) => (
                      <li key={row.pubkey}>
                        {short(row.pubkey)} — {row.reason}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {plan.simulation?.logs.length ? <pre className="mt-2 overflow-auto text-xs text-faint">{plan.simulation.logs.join("\n")}</pre> : null}
              </div>
            ) : null}
            {result ? <p className="mt-3 break-all text-sm text-muted">{result}</p> : null}
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-semibold">Sources</h2>
            <ul className="mt-2 grid gap-1 text-xs text-muted">
              {report.sources.map((source) => (
                <li key={source.name}>
                  {source.name}: {source.status}
                  {source.detail ? ` — ${source.detail}` : ""}
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card px-3 py-3">
      <div className="text-xs text-faint">{label}</div>
      <div className="mt-1 font-mono text-lg">{value}</div>
    </div>
  );
}
