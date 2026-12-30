import { RECOGNIZED_MINTS } from "../../lib/solana/known.ts";
import { cached } from "../../lib/solana/rpc.server.ts";
import { getTokenMetas, metaObservedAt, type JupiterToken } from "../metadata/jupiter.ts";
import { classifyPrice } from "../pricing/confidence.ts";
import { marketTape } from "../pricing/pressure.ts";
import { dexPrice } from "../pricing/dex.ts";
import { getPrices } from "../pricing/jupiter.ts";
import { rankHoldings } from "./rank.ts";
import { scoreFromRules } from "../scoring/asset.ts";
import { scorePortfolio } from "../scoring/portfolio.ts";
import { formatUnits, readDecimals, readMints } from "../token/mints.ts";
import type { AssetRecord, PortfolioPreview, PortfolioReport, PriceQuote, RemainingMint, ScanTiming, TokenMeta } from "../types.ts";
import { asAddress, discoverWallet, WSOL, type HoldingRow } from "../wallet/discover.ts";
import { readWalletIntel } from "../wallet/intelligence.ts";

const MAX_MINTS = 160;
const PRICE_SAMPLE = 400;
const inflight = new Map<string, Promise<PortfolioReport>>();

export function scanPortfolio(address: string): Promise<PortfolioReport> {
  const key = asAddress(address);
  if (!key) return Promise.resolve(invalid(address));
  const existing = inflight.get(key);
  if (existing) return existing;
  const pending = cached(`portfolio:v3:${key}`, 35_000, () => run(key));
  inflight.set(key, pending);
  void pending.finally(() => {
    if (inflight.get(key) === pending) inflight.delete(key);
  });
  return pending;
}

export async function previewPortfolio(address: string): Promise<PortfolioPreview> {
  const key = asAddress(address);
  if (!key) return { ok: false, error: "That is not a valid Solana address.", address, solLamports: null, slot: null, discovered: 0, splMints: 0, token2022Mints: 0, zeroAccounts: 0 };
  const discovered = await discoverWallet(key);
  const failed = discovered.lamports == null && discovered.failedProgram;
  return {
    ok: !failed,
    error: failed ? "Solana RPC did not return a balance or token accounts." : undefined,
    address: key,
    solLamports: discovered.lamports,
    slot: discovered.slot,
    discovered: discovered.holdings.length + ((discovered.lamports ?? 0) > 0 ? 1 : 0),
    splMints: discovered.holdings.filter((row) => row.program === "spl-token").length,
    token2022Mints: discovered.holdings.filter((row) => row.program === "token-2022").length,
    zeroAccounts: discovered.zeroAccounts,
  };
}

export async function inspectMint(mint: string, balance?: { raw: string; accounts: number; program: HoldingRow["program"] }): Promise<AssetRecord | { ok: false; error: string }> {
  const key = asAddress(mint);
  if (!key) return { ok: false, error: "That is not a valid mint address." };
  const chain = await readMints([key]);
  const metas = await getTokenMetas([key]);
  const prices = await getPrices([key]);
  const row: HoldingRow = {
    mint: key,
    raw: BigInt(balance?.raw && /^\d+$/.test(balance.raw) ? balance.raw : "0"),
    accounts: balance?.accounts ?? 0,
    program: balance?.program ?? "spl-token",
  };
  const asset = buildAsset(row, chain.get(key) ?? null, metas.tokens.get(key) ?? null, prices.quotes.get(key) ?? null, metas.error ? "unavailable" : metas.tokens.has(key) ? "ok" : "missing", metaObservedAt());
  if (asset.kind !== "native" && asset.price.usd != null) {
    const dex = await dexPrice(asset.mint);
    const check = classifyPrice({
      jupiterUsd: asset.price.usd,
      jupiterFresh: asset.price.freshness === "live",
      otherUsd: dex.usd,
      liquidityUsd: asset.metadata.liquidityUsd,
    });
    asset.priceCheck = {
      level: check.level,
      reason: check.reason,
      sources: dex.usd == null ? ["Jupiter Price API V3"] : ["Jupiter Price API V3", "DexScreener"],
      observedAt: dex.observedAt,
    };
  }
  return asset;
}

async function run(address: string): Promise<PortfolioReport> {
  const startedAt = new Date().toISOString();
  const startedMs = Date.now();
  const discovered = await discoverWallet(address);
  const sources = [...discovered.sources];
  if (discovered.lamports == null && discovered.failedProgram) {
    return {
      ...emptyReport(address, startedAt, timing(startedAt, startedMs, null, null, "down")),
      ok: false,
      error: "Solana RPC did not return a balance or token accounts.",
      sources,
      coverage: coverageOf(0, 0, [], [], sources),
    };
  }

  const picked = await selectHoldings(discovered.holdings);
  const selected = picked.selected;
  const remaining = picked.remaining;
  const skipped = remaining.length;
  const mints = selected.map((row) => row.mint);
  const priceIds = [...new Set([WSOL, ...mints])];

  const metaIds = [...new Set([WSOL, ...mints])];
  const [chains, metas, prices] = await Promise.all([
    mints.length ? readMints(mints) : Promise.resolve(new Map()),
    metaIds.length ? getTokenMetas(metaIds) : Promise.resolve({ tokens: new Map<string, JupiterToken>(), error: undefined }),
    getPrices(priceIds),
  ]);
  if (metas.error) sources.push({ name: "Jupiter Token API V2", status: "unavailable", detail: metas.error });
  else sources.push({ name: "Jupiter Token API V2", status: "ok", detail: `${metas.tokens.size} records` });
  if (prices.error) sources.push({ name: "Jupiter Price API V3", status: "unavailable", detail: prices.error });
  else sources.push({ name: "Jupiter Price API V3", status: "ok", detail: `${prices.quotes.size} quotes` });

  const observedAt = metaObservedAt();
  const assets: AssetRecord[] = [];
  const solPrice = prices.quotes.get(WSOL) ?? null;
  if ((discovered.lamports ?? 0) > 0) {
    assets.push(nativeAsset(discovered.lamports ?? 0, solPrice, metas.tokens.get(WSOL) ?? null, observedAt));
  }
  for (const row of selected) {
    const status = metas.error ? "unavailable" : metas.tokens.has(row.mint) ? "ok" : "missing";
    assets.push(buildAsset(row, chains.get(row.mint) ?? null, metas.tokens.get(row.mint) ?? null, prices.quotes.get(row.mint) ?? null, status, observedAt));
  }
  assets.sort((a, b) => (b.valueUsd ?? -1) - (a.valueUsd ?? -1));
  await crossCheck(assets, sources);

  const priced = assets.filter((asset) => asset.valueUsd != null && asset.price.change24h != null && asset.price.freshness === "live");
  const pricedUsd = assets.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
  const covered = priced.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
  const changeReliable = pricedUsd > 0 && covered / pricedUsd >= 0.8;
  let changeUsd: number | null = null;
  if (changeReliable) {
    changeUsd = priced.reduce((sum, asset) => {
      const change = asset.price.change24h ?? 0;
      const denom = 1 + change / 100;
      if (!Number.isFinite(denom) || denom === 0) return sum;
      return sum + (asset.valueUsd ?? 0) * (change / 100 / denom);
    }, 0);
  }
  const criticalAlerts = assets.reduce((sum, asset) => sum + asset.alerts.critical, 0);
  const reviewCount = assets.filter((asset) => asset.alerts.critical + asset.alerts.high + asset.alerts.medium > 0 || (asset.score.value != null && asset.score.value < 75) || asset.score.value == null).length;

  let wallet: PortfolioReport["wallet"] = {
    sampleSize: 0,
    failedInSample: 0,
    oldestSampleAt: null,
    newestSampleAt: null,
    ageEstimate: "History was not requested.",
    programsObserved: [],
    programNote: "History UNKNOWN.",
    maliciousExposure: "UNKNOWN",
    concentration: "UNKNOWN",
    ownershipNote: "Not clustered.",
  };
  try {
    wallet = await readWalletIntel(address, assets);
    sources.push({ name: "Wallet history window", status: "ok", detail: `${wallet.sampleSize} signatures` });
  } catch (err) {
    sources.push({ name: "Wallet history window", status: "unavailable", detail: err instanceof Error ? err.message : "failed" });
  }

  const portfolioScore = scorePortfolio(assets);
  const finishedAt = new Date().toISOString();
  const priceObservedAt = latest(assets.map((asset) => (asset.price.freshness === "live" ? asset.price.observedAt : null)));
  const metadataObservedAt = metas.tokens.size ? observedAt : null;
  const rpcStatus = rpcHealth(sources);
  return {
    ok: true,
    address,
    checkedAt: finishedAt,
    slot: discovered.slot,
    solLamports: discovered.lamports,
    assets,
    hiddenZeroAccounts: discovered.zeroAccounts,
    analyzedMints: selected.length,
    skippedMints: skipped,
    remaining,
    coverage: coverageOf(discovered.holdings.length + ((discovered.lamports ?? 0) > 0 ? 1 : 0), assets.length, assets, remaining, sources),
    timing: timing(startedAt, startedMs, priceObservedAt, metadataObservedAt, rpcStatus, finishedAt),
    totals: {
      pricedUsd: assets.some((asset) => asset.valueUsd != null) ? roundUsd(pricedUsd) : null,
      change24hUsd: changeUsd == null ? null : roundUsd(changeUsd),
      change24hPct: changeUsd == null || pricedUsd === 0 ? null : Math.round((changeUsd / (pricedUsd - changeUsd)) * 1000) / 10,
      changeReliable,
      assetCount: assets.length,
      criticalAlerts,
      reviewCount,
    },
    portfolioScore,
    wallet,
    sources,
  };
}

function buildAsset(
  row: HoldingRow,
  chain: Awaited<ReturnType<typeof readMints>> extends Map<string, infer V> ? V | null : null,
  token: JupiterToken | null,
  price: PriceQuote | null,
  metadataStatus: TokenMeta["status"],
  observedAt: string,
): AssetRecord {
  const recognized = Boolean(RECOGNIZED_MINTS[row.mint]);
  const known = RECOGNIZED_MINTS[row.mint];
  const decimals = chain?.decimals ?? (typeof token?.decimals === "number" ? token.decimals : null);
  const nft = decimals === 0 && chain?.supplyRaw === "1";
  const icon = safeIcon(token?.icon);
  const name = token?.name || known?.name || (nft ? "Unlisted NFT" : "Unknown token");
  const symbol = token?.symbol || known?.symbol || (nft ? "NFT" : "—");
  const quote = price ?? {
    usd: null,
    change24h: null,
    source: "Jupiter Price API V3",
    observedAt,
    blockId: null,
    freshness: "unpriced" as const,
  };
  const balanceKnown = row.accounts > 0;
  const balanceUi = !balanceKnown || decimals == null ? null : formatUnits(row.raw, decimals);
  const valueUsd = quote.usd != null && balanceUi != null ? roundUsd(Number(balanceUi) * quote.usd) : null;
  const meta: TokenMeta = {
    status: token ? "ok" : metadataStatus,
    source: token ? "Jupiter Token API V2" : recognized ? "SOLSCAN recognized mints" : "Jupiter Token API V2",
    observedAt,
    name: token?.name ?? known?.name ?? null,
    symbol: token?.symbol ?? known?.symbol ?? null,
    icon,
    holderCount: typeof token?.holderCount === "number" ? token.holderCount : null,
    topHoldersPct: typeof token?.audit?.topHoldersPercentage === "number" ? token.audit.topHoldersPercentage : null,
    liquidityUsd: typeof token?.liquidity === "number" ? token.liquidity : null,
    devAddress: token?.dev ?? null,
    devBalancePct: typeof token?.audit?.devBalancePercentage === "number" ? token.audit.devBalancePercentage : null,
    devMints: typeof token?.audit?.devMints === "number" ? token.audit.devMints : null,
    verified: typeof token?.isVerified === "boolean" ? token.isVerified : null,
    organicScore: null,
  };
  const scored = scoreFromRules({
    mint: row.mint,
    kind: nft ? "nft" : "token",
    recognized,
    observedAt,
    onchainOk: Boolean(chain?.ok),
    program: chain?.program ?? row.program,
    mintAuthority: chain?.mintAuthority,
    freezeAuthority: chain?.freezeAuthority,
    extensions: chain?.extensions ?? [],
    holderCount: meta.holderCount,
    topHoldersPct: meta.topHoldersPct,
    devAddress: meta.devAddress,
    devMints: meta.devMints,
    liquidityUsd: meta.liquidityUsd,
    metadataStatus: meta.status === "ok" || recognized ? "ok" : meta.status,
    verifiedByProvider: meta.verified,
    priceChange24h: quote.change24h,
    buyVolume24h: token?.stats24h?.buyVolume ?? null,
    sellVolume24h: token?.stats24h?.sellVolume ?? null,
    organicBuy24h: token?.stats24h?.buyOrganicVolume ?? null,
    organicSell24h: token?.stats24h?.sellOrganicVolume ?? null,
  });
  return {
    network: "solana-mainnet",
    mint: row.mint,
    kind: nft ? "nft" : "token",
    program: chain?.program ?? row.program,
    balanceRaw: row.raw.toString(),
    decimals,
    balanceUi,
    accounts: row.accounts,
    name,
    symbol,
    icon,
    recognized,
    chain,
    metadata: meta,
    price: quote,
    valueUsd: Number.isFinite(valueUsd ?? NaN) ? valueUsd : null,
    market: marketTape(token, observedAt),
    score: scored.score,
    findings: scored.findings,
    alerts: countAlerts(scored.findings),
  };
}

function nativeAsset(lamports: number, price: PriceQuote | null, token: JupiterToken | null, observedAt: string): AssetRecord {
  const balanceUi = formatUnits(BigInt(lamports), 9);
  const quote = price ?? { usd: null, change24h: null, source: "Jupiter Price API V3", observedAt, blockId: null, freshness: "unpriced" as const };
  const valueUsd = quote.usd != null ? roundUsd(Number(balanceUi) * quote.usd) : null;
  const icon = safeIcon(token?.icon);
  const scored = scoreFromRules({
    mint: "SOL",
    kind: "native",
    recognized: true,
    observedAt,
    onchainOk: true,
    program: "native",
    mintAuthority: null,
    freezeAuthority: null,
    extensions: [],
    holderCount: null,
    topHoldersPct: null,
    devAddress: null,
    devMints: null,
    liquidityUsd: null,
    metadataStatus: "ok",
    verifiedByProvider: true,
    priceChange24h: quote.change24h,
    buyVolume24h: token?.stats24h?.buyVolume ?? null,
    sellVolume24h: token?.stats24h?.sellVolume ?? null,
    organicBuy24h: token?.stats24h?.buyOrganicVolume ?? null,
    organicSell24h: token?.stats24h?.sellOrganicVolume ?? null,
  });
  return {
    network: "solana-mainnet",
    mint: "SOL",
    kind: "native",
    program: "native",
    balanceRaw: String(lamports),
    decimals: 9,
    balanceUi,
    accounts: 1,
    name: "Solana",
    symbol: "SOL",
    icon,
    recognized: true,
    chain: null,
    metadata: {
      status: "ok",
      source: "Native asset",
      observedAt,
      name: "Solana",
      symbol: "SOL",
      icon,
      holderCount: null,
      topHoldersPct: null,
      liquidityUsd: null,
      devAddress: null,
      devBalancePct: null,
      devMints: null,
      verified: true,
      organicScore: null,
    },
    price: quote,
    valueUsd,
    market: marketTape(token, observedAt),
    score: scored.score,
    findings: scored.findings,
    alerts: countAlerts(scored.findings),
  };
}

function countAlerts(findings: AssetRecord["findings"]): AssetRecord["alerts"] {
  const alerts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (const row of findings) {
    if (row.severity === "CRITICAL") alerts.critical += 1;
    else if (row.severity === "HIGH") alerts.high += 1;
    else if (row.severity === "MEDIUM") alerts.medium += 1;
    else if (row.severity === "LOW") alerts.low += 1;
    else alerts.info += 1;
  }
  return alerts;
}

function safeIcon(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("https://")) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function roundUsd(value: number) {
  if (!Number.isFinite(value)) return null;
  if (Math.abs(value) >= 100) return Math.round(value * 100) / 100;
  return Math.round(value * 10_000) / 10_000;
}

function invalid(address: string): PortfolioReport {
  const startedAt = new Date().toISOString();
  return { ...emptyReport(address, startedAt, timing(startedAt, Date.now(), null, null, "down")), ok: false, error: "That is not a valid Solana address." };
}

function emptyReport(address: string, checkedAt: string, scanTiming: ScanTiming): PortfolioReport {
  return {
    ok: false,
    address,
    checkedAt,
    slot: null,
    solLamports: null,
    assets: [],
    hiddenZeroAccounts: 0,
    analyzedMints: 0,
    skippedMints: 0,
    remaining: [],
    coverage: coverageOf(0, 0, [], [], []),
    timing: scanTiming,
    totals: {
      pricedUsd: null,
      change24hUsd: null,
      change24hPct: null,
      changeReliable: false,
      assetCount: 0,
      criticalAlerts: 0,
      reviewCount: 0,
    },
    portfolioScore: scorePortfolio([]),
    wallet: {
      sampleSize: 0,
      failedInSample: 0,
      oldestSampleAt: null,
      newestSampleAt: null,
      ageEstimate: "UNKNOWN",
      programsObserved: [],
      programNote: "UNKNOWN",
      maliciousExposure: "UNKNOWN",
      concentration: "UNKNOWN",
      ownershipNote: "UNKNOWN",
    },
    sources: [],
  };
}

async function selectHoldings(holdings: HoldingRow[]): Promise<{ selected: HoldingRow[]; remaining: RemainingMint[]; priceError?: string }> {
  const ordered = [...holdings].sort((a, b) => (a.mint < b.mint ? -1 : a.mint > b.mint ? 1 : 0));
  const probe = ordered.slice(0, PRICE_SAMPLE);
  const beyond = ordered.slice(PRICE_SAMPLE);
  const [decimals, priced] = await Promise.all([readDecimals(probe.map((row) => row.mint)), getPrices(probe.map((row) => row.mint))]);
  const ranked = rankHoldings(
    probe.map((row) => ({
      row,
      mint: row.mint,
      raw: row.raw,
      decimals: decimals.get(row.mint) ?? null,
      priceUsd: priced.quotes.get(row.mint)?.usd ?? null,
      recognized: Boolean(RECOGNIZED_MINTS[row.mint]),
    })),
    MAX_MINTS,
  );
  return {
    selected: ranked.selected.map((item) => item.row),
    remaining: [
      ...ranked.remaining.map((item) => ({ mint: item.mint, reason: "analysis-cap" as const })),
      ...beyond.map((item) => ({ mint: item.mint, reason: "price-sample-cap" as const })),
    ],
    priceError: priced.error,
  };
}

function coverageOf(discovered: number, analyzed: number, assets: AssetRecord[], remaining: RemainingMint[], sources: { status: "ok" | "unavailable"; name: string; detail?: string }[]) {
  return {
    discovered,
    analyzed,
    remaining: remaining.length,
    unsupported: assets.filter((asset) => asset.kind !== "native" && (asset.program === "unknown" || asset.chain?.ok === false)).length,
    unpriced: assets.filter((asset) => asset.valueUsd == null).length,
    failed: sources.filter((source) => source.status === "unavailable").map((source) => ({ name: source.name, detail: source.detail ?? "failed" })),
  };
}

function rpcHealth(sources: { name: string; status: "ok" | "unavailable" }[]): ScanTiming["rpcStatus"] {
  const chain = sources.filter((source) => source.name === "SOL balance" || source.name.endsWith("accounts"));
  if (!chain.length || chain.every((source) => source.status === "unavailable")) return "down";
  if (chain.some((source) => source.status === "unavailable")) return "degraded";
  return "ok";
}

function timing(startedAt: string, startedMs: number, priceObservedAt: string | null, metadataObservedAt: string | null, rpcStatus: ScanTiming["rpcStatus"], finishedAt = new Date().toISOString()): ScanTiming {
  return {
    startedAt,
    finishedAt,
    durationMs: Math.max(0, Date.now() - startedMs),
    priceObservedAt,
    metadataObservedAt,
    rpcStatus,
  };
}

function latest(values: (string | null)[]) {
  let best: string | null = null;
  for (const value of values) {
    if (value && (!best || value > best)) best = value;
  }
  return best;
}

async function crossCheck(assets: AssetRecord[], sources: { name: string; status: "ok" | "unavailable"; detail?: string }[]) {
  const targets = assets.filter((asset) => asset.kind !== "native" && asset.price.usd != null && asset.mint !== "SOL").slice(0, 6);
  if (!targets.length) return;
  const rows = await Promise.all(targets.map(async (asset) => ({ asset, dex: await dexPrice(asset.mint) })));
  const failed = rows.filter((row) => row.dex.error).length;
  sources.push({
    name: "DexScreener",
    status: failed === rows.length ? "unavailable" : "ok",
    detail: `${rows.length - failed} of ${rows.length} top mints`,
  });
  for (const row of rows) {
    const check = classifyPrice({
      jupiterUsd: row.asset.price.usd,
      jupiterFresh: row.asset.price.freshness === "live",
      otherUsd: row.dex.usd,
      liquidityUsd: row.asset.metadata.liquidityUsd,
    });
    row.asset.priceCheck = {
      level: check.level,
      reason: check.reason,
      sources: row.dex.usd == null ? ["Jupiter Price API V3"] : ["Jupiter Price API V3", "DexScreener"],
      observedAt: row.dex.observedAt,
    };
  }
}
