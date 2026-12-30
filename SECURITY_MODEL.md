# Security model

Default mode is read-only.

SOLSCAN does not request seed phrases, private keys, or automatic swaps. Account cleanup, when used, lists the accounts and requires a wallet signature. The server allowlists CloseAccount only.

Scores are explainable heuristics. Missing data stays unknown and is not treated as safe. Provider keys, when they exist, stay server-side. Birdeye and Helius are not configured.
