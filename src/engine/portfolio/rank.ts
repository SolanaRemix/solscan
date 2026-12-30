export type RankRow = {
  mint: string;
  raw: bigint;
  decimals: number | null;
  priceUsd: number | null;
  recognized: boolean;
};

const SAFE = BigInt(Number.MAX_SAFE_INTEGER);

/** USD from a raw token amount. Price is the only float; the balance stays an integer. */
export function usdFromRaw(raw: bigint, decimals: number, priceUsd: number): number | null {
  if (raw < 0n || decimals < 0 || decimals > 18 || !Number.isFinite(priceUsd) || priceUsd < 0) return null;
  if (priceUsd === 0 || raw === 0n) return 0;
  const priceMicro = BigInt(Math.round(priceUsd * 1_000_000));
  const denom = 10n ** BigInt(decimals);
  const micro = (raw * priceMicro + denom / 2n) / denom;
  if (micro > SAFE) return null;
  const dollars = Number(micro) / 1_000_000;
  return Number.isFinite(dollars) ? dollars : null;
}

export function estimatedUsd(row: Pick<RankRow, "raw" | "decimals" | "priceUsd">): number | null {
  if (row.decimals == null || row.priceUsd == null) return null;
  return usdFromRaw(row.raw, row.decimals, row.priceUsd);
}

/** Rank by priced USD value. Raw token amounts are not comparable across decimals. */
export function rankHoldings<T extends RankRow>(rows: T[], limit: number): { selected: T[]; remaining: T[] } {
  const decorated = rows.map((row) => ({ row, value: estimatedUsd(row) }));
  decorated.sort((a, b) => {
    if (a.value != null && b.value != null && a.value !== b.value) return b.value - a.value;
    if (a.value != null && b.value == null) return -1;
    if (a.value == null && b.value != null) return 1;
    if (a.row.recognized !== b.row.recognized) return a.row.recognized ? -1 : 1;
    return a.row.mint < b.row.mint ? -1 : a.row.mint > b.row.mint ? 1 : 0;
  });
  const cap = Math.max(0, limit);
  return {
    selected: decorated.slice(0, cap).map((item) => item.row),
    remaining: decorated.slice(cap).map((item) => item.row),
  };
}
