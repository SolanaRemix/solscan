import { cached, isoNow } from "../../lib/solana/rpc.server.ts";

export async function geckoPrice(mint: string): Promise<{ usd: number | null; observedAt: string; error?: string }> {
  return cached(`gecko-price:${mint}`, 45_000, () => load(mint));
}

async function load(mint: string): Promise<{ usd: number | null; observedAt: string; error?: string }> {
  const observedAt = isoNow();
  try {
    const res = await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${mint}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return { usd: null, observedAt, error: `GeckoTerminal HTTP ${res.status}` };
    const json = (await res.json()) as { data?: { attributes?: { price_usd?: string } } };
    const usd = Number(json.data?.attributes?.price_usd);
    return { usd: Number.isFinite(usd) && usd > 0 ? usd : null, observedAt };
  } catch (err) {
    return { usd: null, observedAt, error: err instanceof Error ? err.message : "GeckoTerminal failed" };
  }
}