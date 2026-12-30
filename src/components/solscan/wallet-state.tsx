import { createContext } from "react";

export type Signer = (tx: unknown) => Promise<{ serialize: () => Uint8Array }>;

export type WalletState = {
  ready: boolean;
  wallet: string | null;
  walletName: string | null;
  busy: boolean;
  error: string | null;
  mobileStatus: "starting" | "needs-project-id" | "ready";
  connect: () => void;
  disconnect: () => Promise<void>;
  signTransaction: Signer | null;
};

export const DISCONNECTED: WalletState = {
  ready: false,
  wallet: null,
  walletName: null,
  busy: false,
  error: null,
  mobileStatus: "starting",
  connect: () => undefined,
  disconnect: async () => undefined,
  signTransaction: null,
};

export const WalletStateContext = createContext<WalletState>(DISCONNECTED);

const listeners = new Set<(message: string | null) => void>();

export function reportWalletError(message: string | null) {
  for (const listener of listeners) listener(message);
}

export function subscribeWalletError(listener: (message: string | null) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
