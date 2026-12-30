# API

Canonical detail remains in [API_SPEC.md](API_SPEC.md).

Portfolio calls used by the Quantum overview:

- `scanPortfolio` reads one wallet and returns balances, scores, coverage, and price checks for up to six holdings.
- `previewPortfolio` returns discovery counts before the full score finishes.
- `fetchTicker` returns Jupiter prices for SOL, WBTC, and WETH with DELAYED, STALE, or OFFLINE. It never returns LIVE.
- `inspectMint` reads one mint that is already in a scan.

No route returns a price, balance, or score that was not produced by those providers.
