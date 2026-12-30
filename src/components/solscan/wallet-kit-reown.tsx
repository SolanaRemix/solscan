import { useMemo, type ReactNode } from "react";
import { useWrappedReownAdapter } from "@jup-ag/jup-mobile-adapter";
import { UnifiedWalletProvider, type Adapter } from "@jup-ag/wallet-adapter";
import { Bridge, walletConfig } from "./wallet-bridge";

export function ReownShell({ projectId, children }: { projectId: string; children: ReactNode }) {
  const origin = window.location.origin;
  const { reownAdapter, jupiterAdapter } = useWrappedReownAdapter({
    appKitOptions: {
      projectId,
      metadata: {
        name: "SOLSCAN",
        description: "Independent Solana security intelligence. Non-custodial.",
        url: origin,
        icons: [`${origin}/favicon.svg`],
      },
      features: {
        analytics: false,
        email: false,
        socials: [],
      },
      enableWallets: false,
    },
  });
  const wallets = useMemo(
    () => [jupiterAdapter, reownAdapter].filter((item) => item && item.name && item.icon) as Adapter[],
    [jupiterAdapter, reownAdapter],
  );
  return (
    <UnifiedWalletProvider wallets={wallets} config={walletConfig()} localStorageKey="solscan.wallet">
      <Bridge mobileStatus="ready">{children}</Bridge>
    </UnifiedWalletProvider>
  );
}
