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
| Purple / pink system | VERIFIED | `src/styles.css` tokens. Preview screenshots show the dark glass shell, purple-pink connect button, and lavender kickers | — |
| Navigation | VERIFIED | Home, Scan, Portfolio, Radar, Settings. Forensics and NFT stay linked from Settings | — |
| PWA shell | INTEGRATED | Existing Grok manifest, apple touch icon, and theme color remain. Settings states that a browser install is not store approval | Store listing is out of scope |
| RPC fallback and dedupe | IMPLEMENTED | `SOLANA_RPC_URL` and `SOLANA_RPC_FALLBACK` are server-only. Public endpoints remain the fallback. In-flight RPC calls are deduped | A forced outage was not simulated in this pass |
| Admin RBAC, fee writes, denylist edits | BLOCKED | Operator page is read-only | No accounts |
| Helius DAS | BLOCKED | Not required | Compressed NFT inventory is not claimed |
| Shared database | BLOCKED | History and the last pasted address stay in `localStorage` | See DATABASE_SCHEMA.md |

## Source map

- Wallet kit: `src/components/solscan/wallet-kit.tsx`, `wallet-kit-live.tsx`, `wallet-state.tsx`
- Portfolio engine: `src/engine/portfolio`, `security`, `scoring`, `pricing`, `metadata`, `token`, `wallet`
- Portfolio UI: `src/routes/index.tsx`, `src/routes/portfolio.tsx`, `src/routes/asset.tsx`
- Existing scanner: `src/lib/solana/*`, `src/routes/scan.tsx`, `src/routes/wallet.tsx`
