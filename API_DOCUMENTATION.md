# API

Server functions in `src/lib/solana/api.ts`:

- `scanPortfolio` / `previewPortfolio` — wallet discovery and scores.
- `inspectMint` — one mint, plus a DexScreener cross-check when Jupiter returned a price.
- `fetchTicker` — SOL, WBTC, and WETH. Status is never LIVE.
- `fetchMintCore`, `fetchMintIntel`, `fetchMintMarket`, `fetchMintActivity` — the original token scanner.
- `prepareCleanup` / `submitCleanup` — explicit close-account flow.

External calls: Solana JSON-RPC, Jupiter Token API V2, Jupiter Price API V3, DexScreener for up to 24 of the largest positions, and GeckoTerminal only when DexScreener has no price. Birdeye, Helius, Tensor, and Magic Eden are not called.
