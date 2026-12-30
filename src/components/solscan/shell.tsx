import { Link, useRouterState } from "@tanstack/react-router";
import { House, Radar, Search, Settings, Wallet } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { short } from "./format";
import { useSession } from "./store";
import { useWallet } from "./use-wallet";

const NAV = [
  { to: "/", label: "Home", icon: House },
  { to: "/scan", label: "Scan", icon: Search },
  { to: "/portfolio", label: "Portfolio", icon: Wallet },
  { to: "/radar", label: "Radar", icon: Radar },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { ready, wallet, walletName, busy, connect, disconnect, error } = useWallet();

  useEffect(() => {
    void useSession.persist.rehydrate();
  }, []);

  return (
    <div className="relative min-h-dvh bg-void text-fg">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="orb left-orb" />
        <div className="orb right-orb" />
      </div>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-ink/90 px-4 py-5 backdrop-blur-md md:flex">
        <Brand />
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className={cn("flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm", path === item.to ? "bg-panel text-cyan" : "text-muted")}>
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto text-xs leading-relaxed text-faint">Non-custodial. Unknown is not safe. Scores explain evidence only.</p>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-void/80 px-4 py-3 backdrop-blur-md">
          <div className="md:hidden">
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
                {busy ? "Waiting…" : "Connect wallet"}
              </button>
            )}
          </div>
        </header>
        {error ? <p className="px-4 pt-3 text-sm text-amber">{error}</p> : null}
        <main className="page-enter mx-auto w-full max-w-6xl px-4 py-5 pb-dock md:pb-10">{children}</main>
        <footer className="mx-auto hidden max-w-6xl px-4 pb-8 text-xs leading-relaxed text-faint md:block">
          SOLSCAN is an independent portfolio intelligence engine, not the Solscan block explorer. It never asks for a seed phrase and never moves assets without a signature you approve.
        </footer>
      </div>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn("flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-xs leading-none", path === item.to ? "text-cyan" : "text-muted")}
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" width={32} height={32} className="size-8" />
      <span className={cn("font-semibold tracking-wide", compact ? "text-base" : "text-lg")}>SOLSCAN</span>
    </Link>
  );
}
