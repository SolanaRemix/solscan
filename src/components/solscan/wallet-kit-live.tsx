import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { UnifiedWalletProvider, type Adapter } from "@jup-ag/wallet-adapter";
import { Bridge, walletConfig } from "./wallet-bridge";
import type { WalletState } from "./wallet-state";

const PROJECT_ID = (import.meta.env.VITE_REOWN_PROJECT_ID as string | undefined)?.trim() ?? "";

export function WalletKitLive({ children }: { children: ReactNode }) {
  const [Reown, setReown] = useState<ComponentType<{ projectId: string; children: ReactNode }> | null>(null);

  useEffect(() => {
    if (!PROJECT_ID) return;
    let dead = false;
    void import("./wallet-kit-reown").then((mod) => {
      if (!dead) setReown(() => mod.ReownShell);
    });
    return () => {
      dead = true;
    };
  }, []);

  if (PROJECT_ID && Reown) return <Reown projectId={PROJECT_ID}>{children}</Reown>;
  return <BaseShell mobileStatus={PROJECT_ID ? "starting" : "needs-project-id"}>{children}</BaseShell>;
}

function BaseShell({ children, mobileStatus }: { children: ReactNode; mobileStatus: WalletState["mobileStatus"] }) {
  const wallets = useMemo<Adapter[]>(() => [], []);
  return (
    <UnifiedWalletProvider wallets={wallets} config={walletConfig()} localStorageKey="solscan.wallet">
      <Bridge mobileStatus={mobileStatus}>{children}</Bridge>
    </UnifiedWalletProvider>
  );
}
