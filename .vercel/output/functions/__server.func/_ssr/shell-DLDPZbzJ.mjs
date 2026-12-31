import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, f as useRouterState, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as KeyRound, i as Settings, l as Hexagon, o as LayoutGrid, r as Shield, s as LayoutDashboard, t as Wallet } from "../_libs/lucide-react.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as string, i as object, t as array } from "../_libs/zod.mjs";
import { o as WalletStateContext } from "./router-DggBFtnb.mjs";
// node_modules/.nitro/vite/services/ssr/assets/shell-DLDPZbzJ.js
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
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var Query = object({ q: string().min(1).max(200) });
var Mint = object({ mint: string().min(32).max(50) });
var Address = object({ address: string().min(32).max(50) });
var Cleanup = object({
	owner: string().min(32).max(50),
	accounts: array(string().min(32).max(50)).min(1).max(12)
});
var Signed = object({ tx: string().min(20).max(2e4) });
var Portfolio = object({ address: string().min(32).max(50) });
var Inspect = object({ mint: string().min(32).max(50) });
var resolveInput = createServerFn({ method: "POST" }).validator(Query).handler(createSsrRpc("0c2c066efe3569fbc284c0c929e82365bbd070557348e9e6fe883bd068404a61"));
var fetchMintCore = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("a4ce496d5b070130db97c196ebda11ce94ed2db7f5a82d361a287dce6f09fdf9"));
var fetchMintIntel = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("4c8597f89025ef233a6f9e96251a90023ee30da464e2d944d87e4593e646c85c"));
var fetchMintMarket = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("af842f38005191690c1a47abc968d1bf2ff10c5c6cb1f3e4b8ef86f7fad9a944"));
var fetchMintActivity = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("be9aa646d8d4b1c34c26a3d0c6d20fa6f332206b9a655711e6ad6a1df114fc20"));
var fetchCreator = createServerFn({ method: "POST" }).validator(Address).handler(createSsrRpc("e56057de0b856b496692afbfbe4e4005596ca77981bb6f55e208fb53bbce9c6e"));
var fetchWallet = createServerFn({ method: "POST" }).validator(Address).handler(createSsrRpc("d2ff312416466ae56331843567639003239327d6eeddf792d469d4e5cd8ac442"));
var fetchRadar = createServerFn({ method: "GET" }).handler(createSsrRpc("ef6edede55cb8dcaf10286ea1081d81f5bfcf9656c380025e7af87728dc44400"));
var fetchHealth = createServerFn({ method: "GET" }).handler(createSsrRpc("82766eff5ea3495ca8f8d564a921f297e10d5221af3043f53f9eb6bac560f13a"));
var prepareCleanup = createServerFn({ method: "POST" }).validator(Cleanup).handler(createSsrRpc("8e3efd7b0248dcbae096cf46711e5acdfd11282fae4f8fefeeb67a840354dbcc"));
var submitCleanup = createServerFn({ method: "POST" }).validator(Signed).handler(createSsrRpc("65776dd400e3a156bee80738ed00dae0e0b003371175675ffc87a8133cf44796"));
var scanPortfolio = createServerFn({ method: "POST" }).validator(Portfolio).handler(createSsrRpc("701f14ca0c90581712b7f7336f6b97e0995ad970efe263109fcc9045ec3135b1"));
var previewPortfolio = createServerFn({ method: "POST" }).validator(Portfolio).handler(createSsrRpc("7afe5e8b8901302619942990313da28c3406d5a2fe880c1e6acace3956043129"));
var fetchTicker = createServerFn({ method: "GET" }).handler(createSsrRpc("3b510562e32a857cf95bca34259b80525c4ea1c5f55b4c43f66d8d9284265fa3"));
var inspectMint = createServerFn({ method: "POST" }).validator(Inspect).handler(createSsrRpc("2bc7612a95fddb7d79a826870b7699530abc60707ad1992cd0d4ff73e41eb98e"));
function useTicker() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancel = false;
		let timer = 0;
		const load = async () => {
			try {
				const next = await fetchTicker();
				if (!cancel) {
					setRows(next);
					setError(null);
				}
			} catch (err) {
				if (!cancel) setError(err instanceof Error ? err.message : "Ticker unavailable");
			}
		};
		const arm = () => {
			window.clearTimeout(timer);
			if (document.visibilityState === "hidden") return;
			timer = window.setTimeout(() => {
				load().finally(arm);
			}, 6e4);
		};
		load().finally(arm);
		const onVisibility = () => {
			if (document.visibilityState === "hidden") window.clearTimeout(timer);
			else load().finally(arm);
		};
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			cancel = true;
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);
	return {
		rows,
		error
	};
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
	const ticker = useTicker();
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-b border-line bg-void px-4 py-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarketStrip, {
							rows: ticker.rows,
							error: ticker.error
						})
					}),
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
function MarketStrip({ rows, error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto flex w-full max-w-6xl gap-3 overflow-x-auto",
		"aria-label": "Market prices. Polled, not a live socket.",
		children: rows.length ? rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-28 shrink-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-faint",
					children: [
						row.symbol,
						" · ",
						row.status
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-mono text-sm text-cyan",
					children: [
						row.usd == null ? "—" : money(row.usd),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: row.change24h != null && row.change24h < 0 ? "text-ember" : "text-good",
							children: signedPct(row.change24h)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-faint",
					children: [
						row.observedAt ? ago(row.observedAt) : "—",
						" · ",
						row.source
					]
				})
			]
		}, row.mint)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: error ?? "Waiting for Jupiter. Not marked live."
		})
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
export { submitCleanup as C, useWallet as D, useTicker as E, when as O, sol as S, usd as T, quoteLabel as _, fetchMintActivity as a, short as b, fetchMintMarket as c, inspectMint as d, looksLikeAddress as f, previewPortfolio as g, prepareCleanup as h, fetchHealth as i, fetchRadar as l, money as m, ago as n, fetchMintCore as o, mobileWalletLinks as p, fetchCreator as r, fetchMintIntel as s, Shell as t, fetchWallet as u, resolveInput as v, unitPrice as w, signedPct as x, scanPortfolio as y };
