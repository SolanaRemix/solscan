export type RankRow = {
  mint: string;
  raw: bigint;
  decimals: number | null;
  priceUsd: number | null;
  recognized: boolean;
};

export function estimatedUsd(row: Pick<RankRow, "raw" | "decimals" | "priceUsd">): number | null {
  if (row.decimals == null || row.priceUsd == null || !Number.isFinite(row.priceUsd)) return null;
  if (row.decimals < 0 || row.decimals > 18) return null;
  const base = 10n ** BigInt(row.decimals);
  const whole = row.raw / base;
  const frac = row.raw % base;
  const ui = Number(whole) + Number(frac) / Number(base);
  if (!Number.isFinite(ui)) return null;
  const value = ui * row.priceUsd;
  return Number.isFinite(value) ? value : null;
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
