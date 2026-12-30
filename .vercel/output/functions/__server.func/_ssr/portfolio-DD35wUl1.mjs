import { t as ConnectPanel } from "./connect-panel-FN_qwVk9.mjs";
import { n as PortfolioBrowser, r as PortfolioSummary } from "./portfolio-view-Cf52gwa_.mjs";
import { f as useWallet, t as Shell } from "./shell-CYwkbC74.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { a as usePortfolio } from "./use-portfolio-qsZZ-tQZ.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/portfolio-DD35wUl1.js
var import_jsx_runtime = require_jsx_runtime();
function PortfolioPage() {
	const wallet = useWallet().wallet;
	const address = useSession((s) => s.manualAddress) ?? wallet;
	const scan = usePortfolio(address);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Portfolio"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Every asset from one read"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Balances come from finalized Solana RPC. Prices come from Jupiter. Scores are calculated here."
		}),
		!address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectPanel, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioSummary, {
			report: scan.report,
			phase: scan.phase,
			error: scan.error,
			onRefresh: scan.refresh,
			now: scan.now,
			fetchedAt: scan.fetchedAt,
			preview: scan.preview
		}), scan.report?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioBrowser, {
			report: scan.report,
			now: scan.now
		}) : null] })
	] });
}
export { PortfolioPage as component };
