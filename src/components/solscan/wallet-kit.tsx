import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { DISCONNECTED, WalletStateContext } from "./wallet-state";

export function WalletKit({ children }: { children: ReactNode }) {
  const [Live, setLive] = useState<ComponentType<{ children: ReactNode }> | null>(null);

  useEffect(() => {
    let dead = false;
    void import("./wallet-kit-live").then((mod) => {
      if (!dead) setLive(() => mod.WalletKitLive);
    });
    return () => {
      dead = true;
    };
  }, []);

  if (!Live) return <WalletStateContext.Provider value={DISCONNECTED}>{children}</WalletStateContext.Provider>;
  return <Live>{children}</Live>;
}
