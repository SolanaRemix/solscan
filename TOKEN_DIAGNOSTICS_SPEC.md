# Token diagnostics

Mint address is the identity. The scanner reads the mint account, Jupiter metadata, and Jupiter prices.

Buy pressure is `buy / (buy + sell) * 100` on one Jupiter window: organic buy with organic sell when both exist, otherwise total with total. 5m, 1h, 6h, and 24h are the windows Jupiter publishes. 15m and 4h are not shown. Missing volume is NO SIGNAL. Both zero is NO ACTIVITY. A quote older than 15 minutes is STALE.

A single Jupiter price is LOW CONFIDENCE. VERIFIED needs DexScreener within 2% and at least $250,000 reported liquidity. The word LIVE is not used for a polled quote.
