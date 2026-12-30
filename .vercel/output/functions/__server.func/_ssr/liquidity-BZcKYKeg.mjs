import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as ConnectPanel } from "./connect-panel-qiiojY4U.mjs";
import { a as money, f as useWallet, t as Shell } from "./shell-2YTwhOF3.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { a as usePortfolio } from "./use-portfolio-qsZZ-tQZ.mjs";
import { t as readExit } from "./liquidity-CwzXl_Gu.mjs";
// node_modules/.nitro/vite/services/ssr/assets/liquidity-BZcKYKeg.js
var import_jsx_runtime = require_jsx_runtime();
function LiquidityPage() {
	const manual = useSession((state) => state.manualAddress);
	const wallet = useWallet().wallet;
	const address = manual ?? wallet;
	const scan = usePortfolio(address);
	const rows = (scan.report?.assets ?? []).filter((asset) => asset.kind === "token").map((asset) => ({
		asset,
		exit: readExit({
			kind: asset.kind,
			valueUsd: asset.valueUsd,
			liquidityUsd: asset.metadata.liquidityUsd
		})
	})).sort((a, b) => (b.asset.valueUsd ?? -1) - (a.asset.valueUsd ?? -1)).slice(0, 40);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Liquidity"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Reported depth, not a lock"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Figures come from Jupiter's aggregated liquidity on the scan. Nothing here is labeled locked or burned unless a finding already says so from chain evidence."
		}),
		!address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectPanel, {}) : null,
		address && scan.phase === "loading" && !scan.report ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Reading pools after the wallet scan…"
		}) : null,
		scan.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-amber",
			children: scan.error
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 grid gap-2",
			children: rows.map(({ asset, exit }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/asset",
				search: { mint: asset.mint },
				className: "card block p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: asset.symbol
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: exit.label === "THIN EXIT" || exit.label === "SIZE VS POOL" ? "font-mono text-xs text-amber" : "font-mono text-xs text-cyan",
							children: exit.label
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							"Position ",
							asset.valueUsd == null ? "unpriced" : money(asset.valueUsd),
							" · reported liquidity ",
							exit.liquidityUsd == null ? "unknown" : money(exit.liquidityUsd)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-faint",
						children: exit.detail
					})
				]
			}) }, asset.mint))
		}),
		address && scan.report && !rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "No token rows in this scan."
		}) : null
	] });
}
export { LiquidityPage as component };
