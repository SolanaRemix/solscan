import { Link, useRouterState } from "@tanstack/react-router";
import { Hexagon, KeyRound, LayoutDashboard, Radar, Settings, Shield, Wallet } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { short } from "./format";
import { useSession } from "./store";
import { useWallet } from "./use-wallet";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { ready, wallet, walletName, busy, connect, disconnect, error } = useWallet();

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
          <Item to="/radar" label="Intelligence" icon={Radar} active={path === "/radar"} />
          <Item to="/settings" label="Settings" icon={Settings} active={path === "/settings"} />
        </nav>
        <p className="mt-auto text-xs leading-relaxed text-faint">Read-only until you approve a signature. Unknown is not safe.</p>
      </aside>

      <div className="lg:pl-56">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-void/85 px-4 py-3 backdrop-blur-md">
          <div className="lg:hidden">
            <Brand compact />
          </div>
          <div className="ml-auto flex items-center gap-2">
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
        <main className="page-enter mx-auto w-full max-w-6xl px-4 py-5 pb-dock lg:pb-10">{children}</main>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden">
        <div className="flex gap-1 overflow-x-auto px-2 py-1">
          <Mobile to="/" label="Overview" icon={LayoutDashboard} active={path === "/"} />
          <Mobile to="/portfolio" label="Portfolio" icon={Wallet} active={path === "/portfolio"} />
          <Mobile to="/security" label="Security" icon={Shield} active={path === "/security"} />
          <MobileNft active={path === "/nft"} />
          <MobileAccount active={path === "/wallet"} />
          <Mobile to="/radar" label="Intel" icon={Radar} active={path === "/radar"} />
          <Mobile to="/settings" label="Settings" icon={Settings} active={path === "/settings"} />
        </div>
      </nav>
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

function Item({ to, label, icon: Icon, active }: { to: "/" | "/portfolio" | "/security" | "/radar" | "/settings"; label: string; icon: typeof Shield; active: boolean }) {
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

function Mobile({ to, label, icon: Icon, active }: { to: "/" | "/portfolio" | "/security" | "/radar" | "/settings"; label: string; icon: typeof Shield; active: boolean }) {
  return (
    <Link to={to} className={cn("flex min-h-14 min-w-16 shrink-0 flex-col items-center justify-center gap-1 px-2 text-xs", active ? "text-cyan" : "text-muted")}>
      <Icon className="size-5" />
      {label}
    </Link>
  );
}

function MobileNft({ active }: { active: boolean }) {
  return (
    <Link to="/nft" search={{ q: "" }} className={cn("flex min-h-14 min-w-16 shrink-0 flex-col items-center justify-center gap-1 px-2 text-xs", active ? "text-cyan" : "text-muted")}>
      <Hexagon className="size-5" />
      NFTs
    </Link>
  );
}

function MobileAccount({ active }: { active: boolean }) {
  return (
    <Link to="/wallet" search={{ address: "" }} className={cn("flex min-h-14 min-w-16 shrink-0 flex-col items-center justify-center gap-1 px-2 text-xs", active ? "text-cyan" : "text-muted")}>
      <KeyRound className="size-5" />
      Accounts
    </Link>
  );
}