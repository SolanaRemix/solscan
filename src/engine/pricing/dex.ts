import { cached, isoNow } from "../../lib/solana/rpc.server.ts";

export async function dexPrice(mint: string): Promise<{ usd: number | null; observedAt: string; error?: string }> {
  return cached(`dex-price:${mint}`, 45_000, () => load(mint));
}

async function load(mint: string): Promise<{ usd: number | null; observedAt: string; error?: string }> {
  const observedAt = isoNow();
  try {
    const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return { usd: null, observedAt, error: `DexScreener HTTP ${res.status}` };
    const json = (await res.json()) as { pairs?: { chainId?: string; priceUsd?: string; liquidity?: { usd?: number } }[] };
    const best = (json.pairs ?? [])
      .filter((pair) => pair.chainId === "solana" && pair.priceUsd)
      .sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
    const usd = best ? Number(best.priceUsd) : null;
    return { usd: usd != null && Number.isFinite(usd) ? usd : null, observedAt };
  } catch (err) {
    return { usd: null, observedAt, error: err instanceof Error ? err.message : "DexScreener failed" };
  }
}
