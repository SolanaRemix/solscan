import { WSOL } from "../wallet/discover.ts";
import { getPrices } from "./jupiter.ts";

const WBTC = "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh";
const WETH = "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs";

export type TickerRow = {
  symbol: string;
  mint: string;
  usd: number | null;
  change24h: number | null;
  observedAt: string | null;
  status: "DELAYED" | "STALE" | "OFFLINE";
  source: string;
};

export async function readTicker(now = Date.now()): Promise<TickerRow[]> {
  const ids = [WSOL, WBTC, WETH];
  const priced = await getPrices(ids);
  const labels: Record<string, string> = { [WSOL]: "SOL", [WBTC]: "WBTC", [WETH]: "WETH" };
  return ids.map((mint) => {
    const quote = priced.quotes.get(mint);
    const observedAt = quote?.observedAt ?? null;
    const age = observedAt ? now - new Date(observedAt).getTime() : Infinity;
    const status = priced.error && quote?.usd == null ? "OFFLINE" : age > 180_000 ? "STALE" : "DELAYED";
    return {
      symbol: labels[mint] ?? mint,
      mint,
      usd: quote?.usd ?? null,
      change24h: quote?.change24h ?? null,
      observedAt,
      status,
      source: quote?.usd == null ? (priced.error ?? "Jupiter Price API V3") : "Jupiter Price API V3",
    };
  });
}
