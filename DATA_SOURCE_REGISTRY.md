# Data source registry

| Source | Use | Freshness | If it fails |
| --- | --- | --- | --- |
| Solana RPC | Balances, mint accounts, a short signature window | Finalized slot on the report | Portfolio read fails or that section is unavailable. Old values are not labeled live |
| Jupiter Price API V3 | USD prices for holdings, SOL, WBTC, WETH | Quote `observedAt`. The ticker status is DELAYED, STALE, or OFFLINE. It is never LIVE | UNPRICED |
| Jupiter Token API V2 | Name, icon, holders, liquidity estimate | Metadata age on the report | Name falls back. Liquidity gauge can stay unknown |
| DexScreener | Second price for up to six largest holdings | Checked during the scan | Those mints stay single-source, LOW CONFIDENCE |
| RugCheck | Token scanner only | Shown on the mint page | Holder category stays UNKNOWN |
| Helius DAS | Not configured | — | Compressed NFTs are not inventoried |
| Birdeye | Not configured | — | Not called |

Private RPC URLs stay in `SOLANA_RPC_URL` and `SOLANA_RPC_FALLBACK` on the server. `VITE_REOWN_PROJECT_ID` is public and must be present at build time for WalletConnect.
