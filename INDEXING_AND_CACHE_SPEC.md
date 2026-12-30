# Indexing and cache

There is no shared database and no background job runner.

- Server RPC responses use a short in-memory cache with in-flight dedupe.
- The browser keeps the last portfolio report for 60 seconds. Opening another page does not rescan while that copy is fresh.
- A wallet change ignores a late result for the previous address.
- Prices are not labeled live. The ticker status is DELAYED, STALE, or OFFLINE.
- Watchlist rows stay in this browser only.
