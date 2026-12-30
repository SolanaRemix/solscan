import { t as ConnectPanel } from "./connect-panel-KNuW7fDj.mjs";
import { d as useWallet, o as short, t as Shell } from "./shell-C139Jpwq.mjs";
import { a as usePortfolio, r as PortfolioSummary } from "./use-portfolio-WnAWmhOf.mjs";
import { t as useSession } from "./store-BaUgc9zO.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Cumjvd8A.js
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	const manual = useSession((s) => s.manualAddress);
	const setManual = useSession((s) => s.setManualAddress);
	const { wallet, walletName, disconnect } = useWallet();
	const address = manual ?? wallet;
	const scan = usePortfolio(address);
	const mode = manual ? "Read-only address" : walletName ? `Connected ${walletName}` : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/favicon.svg",
				alt: "",
				width: 44,
				height: 44,
				className: "size-11"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "SOLSCAN"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold leading-tight",
				children: "Scan the wallet. See the risk."
			})] })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 max-w-xl text-sm leading-relaxed text-muted",
			children: "Connect Jupiter, Phantom, or Solflare and the portfolio scan starts on its own. Prices are live. Scores stay independent. Missing data stays unknown."
		}),
		address && mode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "min-w-0 text-sm text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs uppercase tracking-wide text-cyan",
					children: mode
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block truncate font-mono",
					children: short(address, 6, 6)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-ghost shrink-0",
				onClick: () => {
					if (manual) setManual(null);
					else disconnect();
				},
				children: "Disconnect"
			})]
		}) : null,
		address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioSummary, {
			report: scan.report,
			phase: scan.phase,
			error: scan.error,
			onRefresh: scan.refresh,
			compact: true,
			now: scan.now,
			fetchedAt: scan.fetchedAt,
			preview: scan.preview
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectPanel, {})
	] });
}
export { Home as component };
