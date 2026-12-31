# Implementation status

Statuses: PLANNED, IMPLEMENTED, INTEGRATED, TESTED, VERIFIED, BLOCKED.
VERIFIED means a live response or simulation was observed, not merely that code exists.

| Feature | Status | Evidence | Blocker |
| --- | --- | --- | --- |
| Jupiter Unified Wallet Kit | INTEGRATED | `@jup-ag/wallet-adapter@0.2.6` is the only connection state. Desktop preview opened the kit modal with Jupiter, Phantom, Solflare, Backpack, and other Wallet Standard rows. No seed phrase is requested. | This browser has no injected wallet, so an approval popup was not completed |
| Jupiter Mobile / WalletConnect | IMPLEMENTED | `@jup-ag/jup-mobile-adapter@0.0.2` plus Reown AppKit `1.8.15` mount only when `VITE_REOWN_PROJECT_ID` is set. The preview has no project ID and says so. No ID was invented. | Host must supply the Reown project ID before QR pairing can be tested |
| iOS / Android wallet approval | BLOCKED | Deep links to Phantom and Solflare stay on narrow screens. Return URL is the current origin. | No physical device and no Reown project in this environment |
| Automatic portfolio scan | VERIFIED | Pasting `9AhKqL…Zrsbkw` started the scan with no second click. Result: about $54,150, slot 487932298, 138 discovered, 138 analyzed, RPC ok, scan 9.3s | — |
| Value ranking, not raw balances | TESTED | `src/engine/portfolio/rank.test.ts`. A 9-decimal dust balance no longer outranks a smaller raw amount with a higher USD value | — |
| Remaining / unpriced / failed counts | VERIFIED | Same wallet: remaining 0, unpriced 119, unsupported 0, failed 1. Unpriced rows stay visible and are not called safe | — |
| Live timers | VERIFIED | The same screen showed last scan time, slot, price age, RPC status, next refresh countdown, and scan duration. The one-second clock does not send a request | Metadata age is unknown when the token API batch fails |
| 60s refresh | IMPLEMENTED | Visibility-aware scheduler in `use-portfolio.ts`. Hidden tabs do not poll. Wallet changes cancel the in-flight client update | A full hidden-tab cycle was not waited out |
| Independent scores | VERIFIED | Gauge 95, low detected risk, confidence 59%. High finding on MMYRO named an active mint authority. Jupiter organic score is still stored as null | Heuristic, not a guarantee |
| Cleanup signing through the adapter | IMPLEMENTED | Wallet forensics calls `signTransaction` from the unified wallet context. Server still allowlists CloseAccount only | No wallet was connected, so nothing was signed or broadcast |
| Solana pink system | INTEGRATED | Graphite field, pink-to-violet actions, cyan numbers, emerald and red status colors | — |
| Quantum overview | INTEGRATED | Cross-checked value, health gauge, risk count, and action count. Explanations stay behind Details | Phone approval of a wallet was not completed |
| Buy/sell pressure | TESTED | `src/engine/pricing/pressure.test.ts`. Organic pair preferred. Zero volume is NO ACTIVITY. Missing volume is NO SIGNAL. 15m and 4h are not invented | Jupiter does not publish 15-minute or 4-hour stats |
| Pressure scale | INTEGRATED | Portfolio, overview, and asset rows read the same Jupiter windows already stored on the scan | A live wallet render is recorded in acceptance evidence when observed |
| Primary navigation | INTEGRATED | Overview, Portfolio, Security, NFTs, Accounts. Settings and Intelligence stay reachable, not on the bottom bar | — |
| Wealth split | TESTED | `src/engine/scoring/wealth.test.ts` keeps an NFT quote out of token wealth and treats a missing second source as an estimate | — |
| Security desk | INTEGRATED | `/security` lists gauges with factors and findings. It is no longer a second copy of Overview | — |
| Price confidence | TESTED | Unit tests refuse to mark a single Jupiter quote VERIFIED. DexScreener is checked for up to six holdings | A live disagreement was not forced |
| Market ticker | IMPLEMENTED | Jupiter prices for SOL, WBTC, and WETH. Status is DELAYED, STALE, or OFFLINE | Not a websocket. Not labeled LIVE |
| Wallet switch isolation | TESTED | `shouldApplyReport` drops a late result for a different address. The previous report is cleared when the address changes | Two extensions were not swapped in this browser |
| NFT appraisal | IMPLEMENTED | Labels are NO MEANINGFUL MARKET, UNVERIFIED, or SPAM / PROMOTIONAL only with a critical finding | Helius DAS is not configured. No sale history is claimed |
| Birdeye | BLOCKED | No API key | Do not invent a second price from it |
| Compressed NFTs | BLOCKED | No Helius key | Ownership of cNFTs is not listed |
| RPC fallback and dedupe | IMPLEMENTED | `SOLANA_RPC_URL` and `SOLANA_RPC_FALLBACK` are server-only. Public endpoints remain the fallback. In-flight RPC calls are deduped | A forced outage was not simulated in this pass |
| Admin RBAC, fee writes, denylist edits | BLOCKED | Operator page is read-only | No accounts |
| Helius DAS | BLOCKED | Not required | Compressed NFT inventory is not claimed |
| Shared database | BLOCKED | History and the last pasted address stay in `localStorage` | See DATABASE_SCHEMA.md |
| Command desk | INTEGRATED | `/desk` links Overview, Portfolio, Security, scanner, liquidity, NFTs, accounts, radar, watchlist, sources, settings, and the read-only operator page | — |
| Liquidity read | TESTED | `readExit` refuses to call missing depth a lock. Thin pools and oversized positions are labeled from Jupiter's reported liquidity | Lock status is not on-chain in this scan |
| Data sources | INTEGRATED | `/sources` shows CONNECTED, UNAVAILABLE, NOT CHECKED, or NOT CONFIGURED. Polled data is not marked LIVE | — |
| Watchlist | IMPLEMENTED | Mints saved in this browser from a token page. No push alert | — |
| Scan reuse | IMPLEMENTED | A fresh report stays in the tab for 60 seconds across page changes. Wallet changes still drop it | Not a shared database |
| Market-supported total | TESTED | Confirmed wealth is only VERIFIED or CROSS-CHECKED. Thin pools, disputed prices, denylisted mints, and NFT quotes stay out of that figure. Balances use integer raw amounts and on-chain decimals | An executable swap quote is not requested, so exit value stays unavailable |
| Shared market tape | INTEGRATED | Every page shows SOL, WBTC, and WETH from the same Jupiter poll. The status is DELAYED, STALE, or OFFLINE | Not a websocket, so it is not labeled LIVE |
| Image addresses | TESTED | `resolveMediaUrl` accepts https, ipfs, and arweave. Broken loads fall back to letters. No substitute image is used | — |
| Production host | BLOCKED | `d2ca31c` is on `main`. Right after that push, https://solscan.grok.me still showed Overview, Portfolio, Security, NFTs, Accounts, and no Desk. It also said WalletConnect QR is available, which this build does not claim without a Reown project ID | The host has not served this commit |

## Source map

- Wallet kit: `src/components/solscan/wallet-kit.tsx`, `wallet-kit-live.tsx`, `wallet-state.tsx`
- Portfolio engine: `src/engine/portfolio`, `security`, `scoring`, `pricing`, `metadata`, `token`, `wallet`
- Portfolio UI: `src/routes/index.tsx`, `src/routes/portfolio.tsx`, `src/routes/asset.tsx`
- Existing scanner: `src/lib/solana/*`, `src/routes/scan.tsx`, `src/routes/wallet.tsx`
