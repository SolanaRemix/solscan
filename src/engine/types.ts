export type SeverityBand = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL";

export type RiskClass =
  | "Low detected risk"
  | "Moderate-low risk"
  | "Elevated risk"
  | "High risk"
  | "Critical risk"
  | "Incomplete";

export type Finding = {
  id: string;
  mint: string;
  category: string;
  severity: SeverityBand;
  confidence: number;
  evidence: string;
  source: string;
  observedAt: string;
  action: string;
  impact: number;
};

export type CategoryBreakdown = {
  id: string;
  label: string;
  status: "scored" | "unknown";
  score: number | null;
};

export type AssetScore = {
  value: number | null;
  classification: RiskClass;
  confidence: number;
  coverage: number;
  breakdown: CategoryBreakdown[];
};

export type PriceQuote = {
  usd: number | null;
  change24h: number | null;
  source: string;
  observedAt: string;
  blockId: number | null;
  freshness: "live" | "stale" | "unpriced";
};

export type ChainMint = {
  ok: boolean;
  error?: string;
  program: "spl-token" | "token-2022" | "unknown";
  programId: string | null;
  decimals: number | null;
  supplyRaw: string | null;
  supplyUi: string | null;
  mintAuthority: string | null | undefined;
  freezeAuthority: string | null | undefined;
  extensions: { name: string; summary: string; concern: "none" | "watch" | "high" }[];
  slot: number | null;
  source: string;
};

export type TokenMeta = {
  status: "ok" | "missing" | "unavailable";
  source: string;
  observedAt: string;
  name: string | null;
  symbol: string | null;
  icon: string | null;
  holderCount: number | null;
  topHoldersPct: number | null;
  liquidityUsd: number | null;
  devAddress: string | null;
  devBalancePct: number | null;
  devMints: number | null;
  verified: boolean | null;
  organicScore: null;
};

export type PressureWindowId = "5m" | "1h" | "6h" | "24h";

export type PressureWindow = {
  id: PressureWindowId;
  label: string;
  present: boolean;
  buy: number | null;
  sell: number | null;
  organicBuy: number | null;
  organicSell: number | null;
};

export type MarketTape = {
  mcap: number | null;
  fdv: number | null;
  updatedAt: string | null;
  observedAt: string;
  windows: PressureWindow[];
};

export type PriceLevel = "VERIFIED" | "CROSS-CHECKED" | "SINGLE SOURCE" | "LOW LIQUIDITY" | "PRICE DISPUTED" | "LOW CONFIDENCE" | "STALE" | "UNPRICED";

export type PriceCheck = {
  level: PriceLevel;
  reason: string;
  sources: string[];
  observedAt: string;
};

export type AssetRecord = {
  network: "solana-mainnet";
  mint: string;
  kind: "native" | "token" | "nft";
  program: "spl-token" | "token-2022" | "native" | "unknown";
  balanceRaw: string;
  decimals: number | null;
  balanceUi: string | null;
  accounts: number;
  name: string;
  symbol: string;
  icon: string | null;
  recognized: boolean;
  chain: ChainMint | null;
  metadata: TokenMeta;
  price: PriceQuote;
  valueUsd: number | null;
  priceCheck?: PriceCheck;
  market?: MarketTape | null;
  score: AssetScore;
  findings: Finding[];
  alerts: { critical: number; high: number; medium: number; low: number; info: number };
};

export type WalletIntel = {
  sampleSize: number;
  failedInSample: number;
  oldestSampleAt: string | null;
  newestSampleAt: string | null;
  ageEstimate: string;
  programsObserved: string[];
  programNote: string;
  maliciousExposure: string;
  concentration: string;
  ownershipNote: string;
};

export type RemainingMint = {
  mint: string;
  reason: "analysis-cap" | "price-sample-cap";
};

export type PortfolioCoverage = {
  discovered: number;
  analyzed: number;
  remaining: number;
  unsupported: number;
  unpriced: number;
  failed: { name: string; detail: string }[];
};

export type ScanTiming = {
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  priceObservedAt: string | null;
  metadataObservedAt: string | null;
  rpcStatus: "ok" | "degraded" | "down";
};

export type PortfolioPreview = {
  ok: boolean;
  error?: string;
  address: string;
  solLamports: number | null;
  slot: number | null;
  discovered: number;
  splMints: number;
  token2022Mints: number;
  zeroAccounts: number;
};

export type PortfolioReport = {
  ok: boolean;
  error?: string;
  address: string;
  checkedAt: string;
  slot: number | null;
  solLamports: number | null;
  assets: AssetRecord[];
  hiddenZeroAccounts: number;
  analyzedMints: number;
  skippedMints: number;
  remaining: RemainingMint[];
  coverage: PortfolioCoverage;
  timing: ScanTiming;
  totals: {
    pricedUsd: number | null;
    change24hUsd: number | null;
    change24hPct: number | null;
    changeReliable: boolean;
    assetCount: number;
    criticalAlerts: number;
    reviewCount: number;
  };
  portfolioScore: {
    status: "scored" | "incomplete" | "empty";
    value: number | null;
    classification: string;
    confidence: number;
    coverage: number;
    notes: string[];
    components: { id: string; label: string; detail: string }[];
  };
  wallet: WalletIntel;
  sources: { name: string; status: "ok" | "unavailable"; detail?: string }[];
};
