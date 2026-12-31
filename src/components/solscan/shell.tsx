import { Link, useRouterState } from "@tanstack/react-router";
import { Hexagon, KeyRound, LayoutDashboard, LayoutGrid, Settings, Shield, Wallet } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { short, money, signedPct, ago } from "./format";
import { useSession } from "./store";
import { useTicker } from "./use-ticker";
import { useWallet } from "./use-wallet";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { ready, wallet, walletName, busy, connect, disconnect, error } = useWallet();
  const ticker = useTicker();

  useEffect(() => {
    void useSession.persist.rehydrate();
  }, []);

  return (
    <div className="relative min-h-dvh bg-void text-fg">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-line bg-ink/90 px-3 py-5 backdrop-blur-md lg:flex">
        <Brand />
        <nav className="mt-8 flex flex-col gap-1">
          <Item to="/" label="Overview" icon={LayoutDashboard} active={path === "/"} />
          <Item to="/portfolio" label="Portfolio" icon={Wallet} active={path === "/portfolio"} />
          <Item to="/security" label="Security" icon={Shield} active={path === "/security"} />
          <NftItem active={path === "/nft"} />
          <AccountItem active={path === "/wallet"} />
          <Item to="/desk" label="Desk" icon={LayoutGrid} active={path === "/desk" || path === "/sources" || path === "/liquidity" || path === "/watch" || path === "/scan" || path === "/radar"} />
        </nav>
        <Link to="/settings" className={cn("mt-auto flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", path === "/settings" ? "text-cyan" : "text-faint")}>
          <Settings className="size-4" />
          Settings
        </Link>
      </aside>

      <div className="lg:pl-56">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-void/85 px-4 py-3 backdrop-blur-md">
          <div className="lg:hidden">
            <Brand compact />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/desk" className="btn btn-ghost px-3 lg:hidden">
              Desk
            </Link>
            <Link to="/settings" aria-label="Settings" className="btn btn-ghost size-11 px-0">
              <Settings className="size-4" />
            </Link>
            {ready && wallet ? (
              <button type="button" className="btn btn-ghost px-3" onClick={() => void disconnect()}>
                <span className="font-mono text-xs">{short(wallet, 4, 4)}</span>
                <span className="text-faint">{walletName}</span>
              </button>
            ) : (
              <button type="button" className="btn btn-primary" disabled={!ready || busy} onClick={() => connect()}>
                {busy ? "Waiting…" : "Connect"}
              </button>
            )}
          </div>
        </header>
        {error ? <p className="px-4 pt-3 text-sm text-amber">{error}</p> : null}
        <div className="border-b border-line bg-void px-4 py-2">
          <MarketStrip rows={ticker.rows} error={ticker.error} />
        </div>
        <main className="page-enter mx-auto w-full max-w-6xl px-4 py-5 pb-dock lg:pb-10">{children}</main>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5">
          <Mobile to="/" label="Overview" icon={LayoutDashboard} active={path === "/"} />
          <Mobile to="/portfolio" label="Portfolio" icon={Wallet} active={path === "/portfolio"} />
          <Mobile to="/security" label="Security" icon={Shield} active={path === "/security"} />
          <MobileNft active={path === "/nft"} />
          <MobileAccount active={path === "/wallet"} />
        </div>
      </nav>
    </div>
  );
}

function MarketStrip({ rows, error }: { rows: { symbol: string; mint: string; usd: number | null; change24h: number | null; status: string; observedAt: string | null; source: string }[]; error: string | null }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl gap-3 overflow-x-auto" aria-label="Market prices. Polled, not a live socket.">
      {rows.length ? (
        rows.map((row) => (
          <div key={row.mint} className="min-w-28 shrink-0">
            <p className="text-xs text-faint">
              {row.symbol} · {row.status}
            </p>
            <p className="font-mono text-sm text-cyan">
              {row.usd == null ? "—" : money(row.usd)} <span className={row.change24h != null && row.change24h < 0 ? "text-ember" : "text-good"}>{signedPct(row.change24h)}</span>
            </p>
            <p className="text-xs text-faint">{row.observedAt ? ago(row.observedAt) : "—"} · {row.source}</p>
          </div>
        ))
      ) : (
        <p className="text-sm text-muted">{error ?? "Waiting for Jupiter. Not marked live."}</p>
      )}
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" width={32} height={32} className="size-8" />
      <span className={compact ? "text-base font-semibold" : "text-lg font-semibold"}>SOLSCAN</span>
    </Link>
  );
}

function Item({ to, label, icon: Icon, active }: { to: "/" | "/portfolio" | "/security" | "/desk"; label: string; icon: typeof Shield; active: boolean }) {
  return (
    <Link to={to} className={cn("flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", active ? "bg-panel text-cyan" : "text-muted")}>
      <Icon className="size-4" />
      {label}
    </Link>
  );
}

function NftItem({ active }: { active: boolean }) {
  return (
    <Link to="/nft" search={{ q: "" }} className={cn("flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", active ? "bg-panel text-cyan" : "text-muted")}>
      <Hexagon className="size-4" />
      NFTs
    </Link>
  );
}

function AccountItem({ active }: { active: boolean }) {
  return (
    <Link to="/wallet" search={{ address: "" }} className={cn("flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", active ? "bg-panel text-cyan" : "text-muted")}>
      <KeyRound className="size-4" />
      Accounts
    </Link>
  );
}

function Mobile({ to, label, icon: Icon, active }: { to: "/" | "/portfolio" | "/security"; label: string; icon: typeof Shield; active: boolean }) {
  return (
    <Link to={to} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs", active ? "text-cyan" : "text-muted")}>
      <Icon className="size-5" />
      {label}
    </Link>
  );
}

function MobileNft({ active }: { active: boolean }) {
  return (
    <Link to="/nft" search={{ q: "" }} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs", active ? "text-cyan" : "text-muted")}>
      <Hexagon className="size-5" />
      NFTs
    </Link>
  );
}

function MobileAccount({ active }: { active: boolean }) {
  return (
    <Link to="/wallet" search={{ address: "" }} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs", active ? "text-cyan" : "text-muted")}>
      <KeyRound className="size-5" />
      Accounts
    </Link>
  );
}