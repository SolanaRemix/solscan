import { cached, isoNow } from "../../lib/solana/rpc.server.ts";

const SEARCH = "https://lite-api.jup.ag/tokens/v2/search";

export type JupiterStats = {
  priceChange?: number;
  buyVolume?: number;
  sellVolume?: number;
  buyOrganicVolume?: number;
  sellOrganicVolume?: number;
};

export type JupiterToken = {
  id: string;
  name?: string;
  symbol?: string;
  icon?: string;
  decimals?: number;
  holderCount?: number;
  liquidity?: number;
  isVerified?: boolean;
  dev?: string;
  audit?: {
    topHoldersPercentage?: number;
    devBalancePercentage?: number;
    devMints?: number;
    mintAuthorityDisabled?: boolean;
    freezeAuthorityDisabled?: boolean;
  };
  stats5m?: JupiterStats | null;
  stats1h?: JupiterStats | null;
  stats6h?: JupiterStats | null;
  stats24h?: JupiterStats | null;
  mcap?: number;
  fdv?: number;
  updatedAt?: string;
};

const memory = new Map<string, { at: number; token: JupiterToken | null }>();
const TTL = 120_000;

export function readCachedToken(mint: string) {
  const hit = memory.get(mint);
  if (!hit || Date.now() - hit.at > TTL) return undefined;
  return hit.token;
}

export async function getTokenMetas(mints: string[]): Promise<{ tokens: Map<string, JupiterToken>; error?: string }> {
  const tokens = new Map<string, JupiterToken>();
  const missing: string[] = [];
  for (const mint of mints) {
    const hit = readCachedToken(mint);
    if (hit === undefined) missing.push(mint);
    else if (hit) tokens.set(mint, hit);
  }
  if (!missing.length) return { tokens };
  let error: string | undefined;
  for (let i = 0; i < missing.length; i += 50) {
    const batch = missing.slice(i, i + 50);
    const key = `jup-meta:${batch.slice().sort().join(",")}`;
    try {
      const rows = await cached(key, TTL, () => fetchTokens(batch));
      const seen = new Set<string>();
      for (const row of rows) {
        if (!row?.id) continue;
        seen.add(row.id);
        memory.set(row.id, { at: Date.now(), token: row });
        tokens.set(row.id, row);
      }
      for (const mint of batch) {
        if (!seen.has(mint) && readCachedToken(mint) === undefined) memory.set(mint, { at: Date.now(), token: null });
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "Jupiter token search failed";
    }
  }
  return { tokens, error };
}

async function fetchTokens(mints: string[]): Promise<JupiterToken[]> {
  const url = `${SEARCH}?query=${encodeURIComponent(mints.join(","))}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Jupiter Token API V2 HTTP ${res.status}`);
  const json = (await res.json()) as JupiterToken[] | { error?: string };
  if (!Array.isArray(json)) throw new Error("Jupiter Token API V2 returned an unexpected payload");
  return json;
}

export function metaObservedAt() {
  return isoNow();
}
