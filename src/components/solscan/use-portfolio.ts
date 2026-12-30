import { useEffect, useState } from "react";
import type { AssetRecord, PortfolioPreview, PortfolioReport } from "@/engine/types";
import { shouldApplyReport } from "@/engine/scoring/quantum";
import { previewPortfolio, scanPortfolio } from "@/lib/solana/api";

const CACHE = new Map<string, { at: number; report: PortfolioReport }>();
const REFRESH_MS = 60_000;

export function peekAsset(mint: string): AssetRecord | null {
  for (const entry of CACHE.values()) {
    const hit = entry.report.assets.find((asset) => asset.mint === mint);
    if (hit) return hit;
  }
  return null;
}

export function usePortfolio(address: string | null) {
  const [report, setReport] = useState<PortfolioReport | null>(null);
  const [preview, setPreview] = useState<PortfolioPreview | null>(null);
  const [phase, setPhase] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!address) {
      setReport(null);
      setPreview(null);
      setPhase("idle");
      setError(null);
      setFetchedAt(null);
      return;
    }

    let cancel = false;
    let timer = 0;
    setReport(null);
    setPreview(null);
    setFetchedAt(null);
    setError(null);
    setPhase("loading");

    const apply = (next: PortfolioReport, at: number) => {
      if (!shouldApplyReport(address, next.address, cancel)) return;
      CACHE.set(address, { at, report: next });
      setReport(next);
      setFetchedAt(at);
      setPhase(next.ok ? "ready" : "error");
      setError(next.ok ? null : (next.error ?? "Scan failed"));
    };

    const run = async (force: boolean) => {
      const hit = CACHE.get(address);
      if (!force && hit && Date.now() - hit.at < REFRESH_MS) {
        apply(hit.report, hit.at);
        return;
      }
      setPhase((current) => (current === "ready" ? current : "loading"));
      setError(null);
      try {
        const discovered = await previewPortfolio({ data: { address } });
        if (cancel) return;
        setPreview(discovered);
        const next = await scanPortfolio({ data: { address } });
        apply(next, Date.now());
      } catch (err) {
        if (cancel) return;
        setPhase("error");
        setError(err instanceof Error ? err.message : "Scan failed");
      }
    };

    const arm = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === "hidden") return;
      timer = window.setTimeout(() => {
        void run(true).finally(() => {
          if (!cancel) arm();
        });
      }, REFRESH_MS);
    };

    void run(tick > 0).finally(() => {
      if (!cancel) arm();
    });

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        window.clearTimeout(timer);
        return;
      }
      const hit = CACHE.get(address);
      if (!hit || Date.now() - hit.at >= REFRESH_MS) {
        void run(true).finally(() => {
          if (!cancel) arm();
        });
        return;
      }
      arm();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancel = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [address, tick]);

  return {
    report,
    preview,
    phase,
    error,
    now,
    fetchedAt,
    refresh: () => {
      if (address) CACHE.delete(address);
      setTick((value) => value + 1);
    },
  };
}
