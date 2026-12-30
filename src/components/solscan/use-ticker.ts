import { useEffect, useState } from "react";
import type { TickerRow } from "@/engine/pricing/ticker";
import { fetchTicker } from "@/lib/solana/api";

export function useTicker() {
  const [rows, setRows] = useState<TickerRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    let timer = 0;
    const load = async () => {
      try {
        const next = await fetchTicker();
        if (!cancel) {
          setRows(next);
          setError(null);
        }
      } catch (err) {
        if (!cancel) setError(err instanceof Error ? err.message : "Ticker unavailable");
      }
    };
    const arm = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === "hidden") return;
      timer = window.setTimeout(() => {
        void load().finally(arm);
      }, 60_000);
    };
    void load().finally(arm);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") window.clearTimeout(timer);
      else void load().finally(arm);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancel = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return { rows, error };
}
