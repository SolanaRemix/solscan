import { f as useWallet, t as Shell } from "./shell-2YTwhOF3.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { a as usePortfolio } from "./use-portfolio-qsZZ-tQZ.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/sources-CxlyHyMh.js
var import_jsx_runtime = require_jsx_runtime();
function SourcesPage() {
	const manual = useSession((state) => state.manualAddress);
	const wallet = useWallet().wallet;
	const address = manual ?? wallet;
	const scan = usePortfolio(address);
	const report = scan.report;
	const rows = [
		{
			name: "Solana RPC",
			state: !report ? "NOT CHECKED" : report.timing.rpcStatus === "ok" ? "CONNECTED" : report.timing.rpcStatus === "down" ? "UNAVAILABLE" : "DEGRADED",
			note: "Finalized JSON-RPC for balances and mints. Polled, not a websocket."
		},
		provider(report, "Jupiter Token API V2", "Names, icons, holder notes, and aggregated liquidity. Organic score is discarded."),
		provider(report, "Jupiter Price API V3", "USD quotes. A single quote stays low confidence until DexScreener agrees."),
		provider(report, "DexScreener", "Cross-check for up to six holdings, plus one mint when you open it alone."),
		{
			name: "Birdeye",
			state: "NOT CONFIGURED",
			note: "No API key on this host."
		},
		{
			name: "Helius DAS",
			state: "NOT CONFIGURED",
			note: "Compressed NFTs are not indexed."
		},
		provider(report, "GeckoTerminal", "Public token price. Called only when DexScreener returns nothing for a checked mint."),
		{
			name: "Tensor / Magic Eden",
			state: "NOT CONFIGURED",
			note: "No sale feed. NFT floors are not invented."
		},
		{
			name: "Jupiter Mobile / Reown",
			state: "NOT CONFIGURED",
			note: "No project ID. Injected wallets still connect."
		},
		{
			name: "Scan cache",
			state: "CACHED",
			note: "The last scan for this tab is reused for 60 seconds so a page change does not rescan. It is not a shared database and it is not labeled live."
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Diagnostics"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Data sources"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: address ? "States below are from the latest scan of the current address." : "Connect or paste a wallet to see which providers answered. Static rows stay honest either way."
		}),
		scan.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-amber",
			children: scan.error
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 grid gap-2",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "card p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: row.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: tone(row.state),
						children: row.state
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: row.note
				})]
			}, row.name))
		}),
		report?.coverage.failed.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 grid gap-1 text-sm text-amber",
			children: report.coverage.failed.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				item.name,
				": ",
				item.detail
			] }, item.name))
		}) : null
	] });
}
function provider(report, name, note) {
	const hit = report?.sources.find((source) => source.name === name);
	if (!report) return {
		name,
		state: "NOT CHECKED",
		note
	};
	if (!hit) return {
		name,
		state: "NOT CHECKED",
		note: `${note} This scan did not record a call.`
	};
	return {
		name,
		state: hit.status === "ok" ? "CONNECTED" : "UNAVAILABLE",
		note: hit.detail ? `${note} ${hit.detail}` : note
	};
}
function tone(state) {
	if (state === "UNAVAILABLE" || state === "DEGRADED") return "font-mono text-xs text-ember";
	if (state === "NOT CONFIGURED" || state === "NOT CHECKED") return "font-mono text-xs text-amber";
	return "font-mono text-xs text-cyan";
}
export { SourcesPage as component };
