import { useContext } from "react";
import { WalletStateContext } from "./wallet-state";

export function mobileWalletLinks() {
  if (typeof window === "undefined") return [];
  const url = encodeURIComponent(window.location.href);
  const ref = encodeURIComponent(window.location.origin);
  return [
    { name: "Open in Phantom", href: `https://phantom.app/ul/browse/${url}?ref=${ref}` },
    { name: "Open in Solflare", href: `https://solflare.com/ul/v1/browse/${url}?ref=${ref}` },
  ];
}

export function useWallet() {
  return useContext(WalletStateContext);
}
