import { useEffect, useRef, useState, type ReactNode } from "react";
import { useUnifiedWallet, useUnifiedWalletContext } from "@jup-ag/wallet-adapter";
import { useSession } from "./store";
import { reportWalletError, subscribeWalletError, WalletStateContext, type Signer, type WalletState } from "./wallet-state";

export function Bridge({ children, mobileStatus }: { children: ReactNode; mobileStatus: WalletState["mobileStatus"] }) {
  const wallet = useUnifiedWallet();
  const modal = useUnifiedWalletContext();
  const [error, setError] = useState<string | null>(null);
  const clearManual = useSession((s) => s.setManualAddress);
  const previous = useRef<string | null>(null);

  useEffect(() => subscribeWalletError(setError), []);

  const address = wallet.publicKey?.toBase58() ?? null;
  useEffect(() => {
    if (address && address !== previous.current) clearManual(null);
    previous.current = address;
  }, [address, clearManual]);

  const sign = wallet.signTransaction;
  const signTransaction: Signer | null = sign
    ? async (tx) => {
        const signed = await sign(tx as Parameters<typeof sign>[0]);
        return signed as { serialize: () => Uint8Array };
      }
    : null;

  const value: WalletState = {
    ready: true,
    wallet: wallet.connected ? address : null,
    walletName: wallet.wallet?.adapter.name ?? null,
    busy: wallet.connecting,
    error,
    mobileStatus,
    connect: () => {
      setError(null);
      modal.setShowModal(true);
    },
    disconnect: async () => {
      try {
        await wallet.disconnect();
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not disconnect.");
      }
    },
    signTransaction: wallet.connected ? signTransaction : null,
  };

  return <WalletStateContext.Provider value={value}>{children}</WalletStateContext.Provider>;
}

export function walletConfig() {
  const origin = window.location.origin;
  return {
    autoConnect: true,
    env: "mainnet-beta" as const,
    theme: "dark" as const,
    lang: "en" as const,
    metadata: {
      name: "SOLSCAN",
      description: "Independent Solana security intelligence. Non-custodial.",
      url: origin,
      iconUrls: [`${origin}/favicon.svg`],
    },
    walletlistExplanation: {
      href: "https://dev.jup.ag/docs/tool-kits/wallet-kit/",
    },
    notificationCallback: {
      onConnect: () => reportWalletError(null),
      onConnecting: () => reportWalletError(null),
      onDisconnect: () => reportWalletError(null),
      onNotInstalled: (props: { walletName: string }) => {
        reportWalletError(`${props.walletName} is not available in this browser.`);
      },
    },
  };
}
