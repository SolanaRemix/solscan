# SOLSCAN master spec

SOLSCAN is an independent Solana portfolio intelligence and token security app. It is not the Solscan block explorer.

Mission: connect a wallet or paste a public address, discover the assets, and show explainable risk from data that was actually retrieved. A high score is not a guarantee. Missing data is UNKNOWN, never SAFE.

## V2 portfolio path

```text
Connect or paste a public address
  -> scanPortfolio server function
  -> src/engine/portfolio
  -> Solana JSON-RPC finalized (balance, SPL, Token-2022)
  -> batched mint reads
  -> Jupiter Token API V2 (metadata, holders, liquidity estimates)
  -> Jupiter Price API V3 (USD)
  -> src/engine/security rules
  -> src/engine/scoring (independent; Jupiter organic score is discarded)
  -> portfolio value-weight, separate from confidence
  -> glass UI
```

Canonical identity is `solana-mainnet` + mint address. Native SOL is a separate row from wrapped SOL. Zero-balance token accounts are hidden from the asset list and counted for later review. The portfolio score is value-weighted, not an average. Unpriced assets are excluded from the weight and are not treated as safe.

## Token scanner path

The mint, wallet, NFT, radar, and optional close-account flows remain.

```text
User input
  -> SOLSCAN server functions (src/lib/solana/api.ts)
  -> Intelligence engine (src/lib/solana/engine.server.ts)
  -> Solana JSON-RPC, DexScreener, RugCheck
  -> Independent scorer (src/lib/solana/score.ts)
```

The token scorer does not copy RugCheck's numeric score. RugCheck notes are labeled external.

## Score bands

| Score | Classification |
| --- | --- |
| 90–100 | Low detected risk |
| 75–89 | Moderate-low risk |
| 50–74 | Elevated risk |
| 25–49 | High risk |
| 0–24 | Critical risk |

No portfolio number is shown when priced coverage is missing. That state is INCOMPLETE ANALYSIS.

## Non-custodial rules

No seed phrases, private keys, or hidden fees. Connect is read-only. Blockchain writes require a preview, a successful simulation, and a wallet signature. The server rejects any submitted transaction that is not a token `CloseAccount` paying rent back to the signer.

## Explicit non-goals

Full genesis tracing, whale tape, Helius as a required dependency, shared user accounts, and a fee treasury. See IMPLEMENTATION_STATUS.md.

## V4 visual pressure

The overview leads with value, one health gauge, a risk count, and an action count. Every fungible row carries a buy/sell scale from Jupiter Token API V2 stats.

`buyPressure = buy / (buy + sell) * 100` on one consistent pair: organic buy with organic sell when both exist, otherwise total buy with total sell. Never mix the two. Windows shown are only 5m, 1h, 6h, and 24h. Missing volume is NO SIGNAL. Both zero is NO ACTIVITY. A provider timestamp older than 15 minutes is STALE. The percent is not a price prediction. NFT quotes stay out of verified wealth.
