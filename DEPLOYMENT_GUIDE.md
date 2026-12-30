# SOLSCAN deployment

SOLSCAN ships from this repository through the existing Grok / Vercel contract. Do not change the dev port, the Nitro Vercel preset, `serverDir`, or `grokPwaPlugin()`.

## Repository

- App root is this project.
- Production build: `npm run build` (Vite + Nitro, Vercel preset).
- Preview of the built output is separate from the live dev server. Do not point the live preview at the production preview port.

## Required environment

Set these on the host. Do not commit them and do not invent values.

| Name | Where it runs | Required | Purpose |
| --- | --- | --- | --- |
| `SOLANA_RPC_URL` | Server only | No | Primary Solana HTTPS RPC. Falls back to public mainnet endpoints when unset. |
| `SOLANA_RPC_FALLBACK` | Server only | No | Second HTTPS RPC used after the primary fails. |
| `VITE_REOWN_PROJECT_ID` | Browser, inlined at build | No | Reown project ID for Jupiter Mobile and WalletConnect QR. Create it at https://dashboard.reown.com/ and allow the deployed origin. Set it before `npm run build`. Vite does not read it at runtime. |

`VITE_` variables are the only ones that reach the browser. Do not put a private RPC key in a `VITE_` name.

If `VITE_REOWN_PROJECT_ID` is missing, SOLSCAN keeps Wallet Standard wallets (Phantom, Solflare, Backpack, Jupiter extension, and any other injected wallet) and shows that QR pairing is not configured.

## Reown

1. Create a project at https://dashboard.reown.com/.
2. Copy the project ID into `VITE_REOWN_PROJECT_ID`.
3. Allowlist the real site origin. The adapter sends that origin as the WalletConnect metadata URL so approval can return to the same SOLSCAN screen.
4. Do not enable a second wallet stack. Jupiter Unified Wallet Kit is the only connection state.

## RPC

Public mainnet-beta and publicnode are the built-in fallbacks. A private endpoint is optional and stays on the server. The client never receives the URL.

## Jupiter

Token API V2 and Price API V3 are called from the server. No Jupiter API key is required for the lite endpoints used here. SOLSCAN does not read Jupiter Organic Score into its own score.

## Grok preview

The live preview is the running dev server. After a restart, `startup.sh` brings it back with `npm run dev`.

## Vercel

The platform deploys the build produced by `npm run build`. Keep:

- `grokPwaPlugin()`
- Nitro `preset: "vercel"`
- `serverDir: "./server"`

Install uses `npm install --omit=dev`, so runtime packages, including the wallet kit, stay in `dependencies`.

## Custom domain

Point DNS at the Vercel project the platform already created. Set the same origin in the Reown project. WalletConnect will not return users to a domain that is not allowlisted.

## Install as a PWA

Use the browser install prompt or the iOS share sheet. The manifest, apple touch icon, and theme color are already injected. Installing the PWA is not App Store or Play Store approval. Those stores need a separate native wrapper and their own review.

## Phone checks

- iPhone Safari: injected wallets are absent. Use Phantom or Solflare browse links, or WalletConnect once the Reown ID is set.
- Android Chrome: Wallet Standard or WalletConnect.
- Desktop Chromium: Phantom, Solflare, Backpack, Jupiter extension.

Do not broadcast a cleanup transaction during a check. Preview and simulation are enough.

## Rollback

Redeploy the previous Vercel deployment from the host dashboard. The app does not store user keys. Scan history is only in the browser.
