# Acceptance evidence

Observed against Solana mainnet from the running app. Figures move with the chain.

## V3 wallet and portfolio

- Jupiter Unified Wallet Kit `@jup-ag/wallet-adapter@0.2.6` opened its modal in the desktop preview. Visible rows included Jupiter Wallet, Phantom, Solflare, Backpack, and other Wallet Standard wallets. Console had no uncaught errors.
- `VITE_REOWN_PROJECT_ID` is unset. The connect panel says Jupiter Mobile and WalletConnect QR need that host variable. No project ID was invented. Injected-wallet discovery still runs.
- `@jup-ag/jup-mobile-adapter@0.0.2` and Reown AppKit `1.8.15` are installed and mounted only when that variable is present.
- Public wallet `9AhKqLR67hwapvG8SA2JFXaCshXc9nALJjpKaHZrsbkw` scanned automatically after the address was submitted.
- Result on screen: portfolio value about $54,150, 24h about -5.2% because priced coverage was treated as reliable, security gauge 95, classification "Low detected risk", confidence 59%, coverage 100% of the scored book.
- Counts: discovered 138, analyzed 138, remaining 0, unpriced 119, unsupported 0, failed provider requests 1.
- Timers: slot 487932298, RPC ok, scan duration 9.3s, price age counted in seconds, next refresh counted down. The clock is local. It does not request the network every second.
- A high finding rendered for MMYRO with the active mint authority and a top-holder note. The note says a pool can sit inside that percentage.
- Ranking unit test: a 9-decimal raw balance of 1e12 at a tiny price ranks below a 6-decimal balance worth more dollars. Overflow stays in `remaining` instead of being dropped.
- Asset score unit tests still pass, including "missing holder data is unknown" and "one critical dust token does not erase a large clean balance."
- Production build completed and the built app rendered the same home screen as the dev preview, with no console errors and no layout divergence.

## Earlier scanner evidence still in force

- BONK and USDC mint reads, RugCheck holders, and DexScreener liquidity stay on the token scanner only.
- Mad Lads previously scored high risk because mint and freeze authorities were still set. No floor was invented.
- Cleanup simulation of two empty accounts logged CloseAccount. The wallet address itself was rejected as "Not a token account."

## Quantum pass

- Home navigation is Overview, Portfolio, Security, NFTs, Accounts, Intelligence, Settings.
- Jupiter Price API V3 returned SOL at about $58.95 and WBTC at about $48,573. The ticker status was DELAYED, not LIVE.
- Price rules were unit-tested: a single Jupiter quote stays LOW CONFIDENCE. Agreement within 2% and at least $250k liquidity is required before VERIFIED.
- Changing wallets clears the previous report. A helper test rejects a late response whose address does not match.
- NFT rows with no price are NO MEANINGFUL MARKET. A quote without a checked sale is UNVERIFIED. Helius DAS and Birdeye are not configured.
- Five gauges are derived from the existing scan. Liquidity stays unknown when that category does not cover half of priced value. A denylist miss is not a high-confidence clean result.
- The headline number is priced fungible tokens. NFT quotes are excluded. A unit test checks that a $500 NFT quote does not enter token wealth, and that a token without a second source stays in the estimate bucket.
- Security is a findings desk. Overview no longer repeats the same gauge board as the only security view.
- A later read of `9AhKqL…Zrsbkw` showed priced tokens $54,149, 24h −5.2% because fungible coverage was reliable, cross-checked $54,132, low-confidence $16.30, 119 unpriced, NFT quotes none, slot 487944634, RPC ok. Gauges were 95 / 95 / 99 / 71 / 60. Ticker was DELAYED: SOL about $59.15, WBTC about $48,772, WETH about $1,564. No console errors.
- Commit `9ba125e` was pushed to `main` on SolanaRemix/solscan. The public site was fetched right after that push and still showed the previous interface. Deployment of this commit is not verified.


- `npm test` still fails 8 existing Grok share-card tests. They read this app's `src/lib/og/site.json` title `SOLSCAN` and expect a fixture title such as `Hello World`. That is the platform injector, not the security engine. Rank and score tests pass.
- No Phantom, Solflare, or Jupiter approval was clicked. This environment has no extension.
- iPhone Safari, iPad Safari, and Android Chrome were not driven. Deep links and the Reown path are implemented, not verified on a device.
- App Store and Play Store approval is not claimed.

## Pressure scale

A public-wallet scan rendered real 5-minute Jupiter organic pressure, not a flat 50. Observed labels included NO SIGNAL, 0.3% STRONG SELL, 50% NEUTRAL, 52.9% NEUTRAL, 53% NEUTRAL, and 70.1% BUY. Fifteen-minute and four-hour controls are absent because Jupiter Token API V2 does not return those windows. The marker is a market observation, not a forecast.

## Not claimed

A signed mainnet cleanup, compressed-NFT inventory via Helius, complete historical tracing, or Jupiter Organic Score as a safety rating.
