import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Shell } from "./shell-DLDPZbzJ.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { i as NETWORK_FEE_LAMPORTS } from "./known-CG8QtSLK.mjs";
// node_modules/.nitro/vite/services/ssr/assets/settings-Bee3rGzG.js
var import_jsx_runtime = require_jsx_runtime();
function SettingsPage() {
	const clearHistory = useSession((s) => s.clearHistory);
	const setManual = useSession((s) => s.setManualAddress);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Settings"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "What this app will and will not do"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4 text-sm leading-relaxed text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "SOLSCAN reads public Solana data. Connecting a wallet is read-only until you separately approve a transaction." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2",
					children: "It will not ask for a seed phrase, private key, or password. It will not swap, sell, transfer, or close accounts by itself."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2",
					children: "This product is not the Solscan block explorer. Its score is not Jupiter's organic score."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Data sources"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-2 grid gap-1 text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Primary: Solana JSON-RPC, finalized commitment, SPL Token and Token-2022." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Secondary: Jupiter Token API V2 for names, icons, holders, and liquidity estimates." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Secondary: Jupiter Price API V3 for USD prices. Missing prices stay UNPRICED." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Token scanner still uses DexScreener and RugCheck as labeled external notes." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Embedded threat denylist: empty. A miss is not safety." })
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "More tools"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/desk",
						className: "btn btn-ghost justify-start",
						children: "All desks"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/sources",
						className: "btn btn-ghost justify-start",
						children: "Data sources"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/liquidity",
						className: "btn btn-ghost justify-start",
						children: "Liquidity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/watch",
						className: "btn btn-ghost justify-start",
						children: "Watchlist"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/scan",
						search: { q: "" },
						className: "btn btn-ghost justify-start",
						children: "Token scanner"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/wallet",
						search: { address: "" },
						className: "btn btn-ghost justify-start",
						children: "Wallet forensics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/nft",
						search: { q: "" },
						className: "btn btn-ghost justify-start",
						children: "NFT desk"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/radar",
						className: "btn btn-ghost justify-start",
						children: "Intelligence"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin",
						className: "btn btn-ghost justify-start",
						children: "Operator status"
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4 text-sm leading-relaxed text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-fg",
					children: "Install"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2",
					children: "SOLSCAN can be installed as a PWA from the browser share sheet or install prompt. That is not an App Store or Google Play listing. Store distribution needs a separate native package and review."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2",
					children: [
						"Jupiter Mobile and WalletConnect QR use Reown only when VITE_REOWN_PROJECT_ID is set on the host.",
						" ",
						"No project ID is configured, so injected wallets stay available and QR pairing stays off."
					]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Fees"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-muted",
				children: [
					"Service fee ",
					0,
					" lamports. Treasury ",
					"unset",
					". Network fee estimate ",
					NETWORK_FEE_LAMPORTS,
					" lamports per signature. No hidden platform fee."
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "btn btn-ghost mt-4",
			onClick: () => {
				clearHistory();
				setManual(null);
			},
			children: "Clear scans saved in this browser"
		})
	] });
}
export { SettingsPage as component };
