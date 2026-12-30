import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, f as useRouterState, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as KeyRound, i as Settings, l as Hexagon, o as LayoutGrid, r as Shield, s as LayoutDashboard, t as Wallet } from "../_libs/lucide-react.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { o as WalletStateContext } from "./router-Bj3pYmR2.mjs";
// node_modules/.nitro/vite/services/ssr/assets/shell-2YTwhOF3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function short(value, lead = 4, tail = 4) {
	if (value.length <= lead + tail + 1) return value;
	return `${value.slice(0, lead)}…${value.slice(-tail)}`;
}
function sol(lamports) {
	return (lamports / 1e9).toFixed(4);
}
function usd(value) {
	if (value == null) return "Unknown";
	if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
	if (value >= 1e3) return `$${Math.round(value).toLocaleString()}`;
	return `$${value.toFixed(2)}`;
}
function when(unix) {
	if (!unix) return "Unknown time";
	return (/* @__PURE__ */ new Date(unix * 1e3)).toLocaleString();
}
function ago(iso) {
	const delta = Date.now() - new Date(iso).getTime();
	const mins = Math.max(0, Math.round(delta / 6e4));
	if (mins < 1) return "just now";
	if (mins < 60) return `${mins}m ago`;
	const hours = Math.round(mins / 60);
	if (hours < 48) return `${hours}h ago`;
	return `${Math.round(hours / 24)}d ago`;
}
function money(value) {
	if (value == null || !Number.isFinite(value)) return "—";
	const abs = Math.abs(value);
	const sign = value < 0 ? "-" : "";
	if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
	if (abs >= 1e4) return `${sign}$${Math.round(abs).toLocaleString()}`;
	if (abs >= 1) return `${sign}$${abs.toFixed(2)}`;
	return `${sign}$${abs.toFixed(2)}`;
}
function unitPrice(value) {
	if (value == null || !Number.isFinite(value)) return "UNPRICED";
	if (value === 0) return "$0";
	if (value >= 1e3) return `$${value.toLocaleString(void 0, { maximumFractionDigits: 2 })}`;
	if (value >= 1) return `$${value.toFixed(2)}`;
	if (value >= .01) return `$${value.toFixed(4)}`;
	return `$${value.toPrecision(3)}`;
}
function signedPct(value) {
	if (value == null || !Number.isFinite(value)) return "—";
	return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}
function quoteLabel(freshness) {
	if (freshness === "unpriced") return "UNPRICED";
	if (freshness === "stale") return "STALE";
	return "DELAYED";
}
function looksLikeAddress(value) {
	return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value.trim());
}
function mobileWalletLinks() {
	if (typeof window === "undefined") return [];
	const url = encodeURIComponent(window.location.href);
	const ref = encodeURIComponent(window.location.origin);
	return [{
		name: "Open in Phantom",
		href: `https://phantom.app/ul/browse/${url}?ref=${ref}`
	}, {
		name: "Open in Solflare",
		href: `https://solflare.com/ul/v1/browse/${url}?ref=${ref}`
	}];
}
function useWallet() {
	return (0, import_react.useContext)(WalletStateContext);
}
function Shell({ children }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const { ready, wallet, walletName, busy, connect, disconnect, error } = useWallet();
	(0, import_react.useEffect)(() => {
		useSession.persist.rehydrate();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh bg-void text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-line bg-ink/90 px-3 py-5 backdrop-blur-md lg:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "mt-8 flex flex-col gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
								to: "/",
								label: "Overview",
								icon: LayoutDashboard,
								active: path === "/"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
								to: "/portfolio",
								label: "Portfolio",
								icon: Wallet,
								active: path === "/portfolio"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
								to: "/security",
								label: "Security",
								icon: Shield,
								active: path === "/security"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NftItem, { active: path === "/nft" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountItem, { active: path === "/wallet" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
								to: "/desk",
								label: "Desk",
								icon: LayoutGrid,
								active: path === "/desk" || path === "/sources" || path === "/liquidity" || path === "/watch" || path === "/scan" || path === "/radar"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/settings",
						className: cn("mt-auto flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", path === "/settings" ? "text-cyan" : "text-faint"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" }), "Settings"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:pl-56",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-void/85 px-4 py-3 backdrop-blur-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lg:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, { compact: true })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/desk",
									className: "btn btn-ghost px-3 lg:hidden",
									children: "Desk"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/settings",
									"aria-label": "Settings",
									className: "btn btn-ghost size-11 px-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" })
								}),
								ready && wallet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "btn btn-ghost px-3",
									onClick: () => void disconnect(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-xs",
										children: short(wallet, 4, 4)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-faint",
										children: walletName
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "btn btn-primary",
									disabled: !ready || busy,
									onClick: () => connect(),
									children: busy ? "Waiting…" : "Connect"
								})
							]
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-4 pt-3 text-sm text-amber",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						className: "page-enter mx-auto w-full max-w-6xl px-4 py-5 pb-dock lg:pb-10",
						children
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mobile, {
							to: "/",
							label: "Overview",
							icon: LayoutDashboard,
							active: path === "/"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mobile, {
							to: "/portfolio",
							label: "Portfolio",
							icon: Wallet,
							active: path === "/portfolio"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mobile, {
							to: "/security",
							label: "Security",
							icon: Shield,
							active: path === "/security"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileNft, { active: path === "/nft" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileAccount, { active: path === "/wallet" })
					]
				})
			})
		]
	});
}
function Brand({ compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/",
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: "/favicon.svg",
			alt: "",
			width: 32,
			height: 32,
			className: "size-8"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: compact ? "text-base font-semibold" : "text-lg font-semibold",
			children: "SOLSCAN"
		})]
	});
}
function Item({ to, label, icon: Icon, active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: cn("flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", active ? "bg-panel text-cyan" : "text-muted"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), label]
	});
}
function NftItem({ active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/nft",
		search: { q: "" },
		className: cn("flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", active ? "bg-panel text-cyan" : "text-muted"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hexagon, { className: "size-4" }), "NFTs"]
	});
}
function AccountItem({ active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/wallet",
		search: { address: "" },
		className: cn("flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm", active ? "bg-panel text-cyan" : "text-muted"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-4" }), "Accounts"]
	});
}
function Mobile({ to, label, icon: Icon, active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs", active ? "text-cyan" : "text-muted"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" }), label]
	});
}
function MobileNft({ active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/nft",
		search: { q: "" },
		className: cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs", active ? "text-cyan" : "text-muted"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hexagon, { className: "size-5" }), "NFTs"]
	});
}
function MobileAccount({ active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/wallet",
		search: { address: "" },
		className: cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-xs", active ? "text-cyan" : "text-muted"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-5" }), "Accounts"]
	});
}
export { money as a, signedPct as c, usd as d, useWallet as f, mobileWalletLinks as i, sol as l, ago as n, quoteLabel as o, when as p, looksLikeAddress as r, short as s, Shell as t, unitPrice as u };
