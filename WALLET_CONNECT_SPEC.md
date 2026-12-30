# Wallet connect

One connection state: `@jup-ag/wallet-adapter` via `WalletState`. Phantom, Solflare, Backpack, Jupiter, and other Wallet Standard wallets use that modal.

Jupiter Mobile and WalletConnect mount only when `VITE_REOWN_PROJECT_ID` is set. No ID is invented.

The app never asks for a seed or private key. Cleanup is the only signature path, and it still requires an explicit approval. Switching the address drops the previous report before the next scan is applied.

A copied public address is read-only. It is not a connected session.
