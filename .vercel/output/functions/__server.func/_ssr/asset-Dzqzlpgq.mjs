import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { t as AssetInvestigation } from "./portfolio-view-Cf52gwa_.mjs";
import { p as when, s as short, t as Shell } from "./shell-CYwkbC74.mjs";
import { r as peekAsset } from "./use-portfolio-qsZZ-tQZ.mjs";
import { r as fetchMintActivity, u as inspectMint } from "./api-BzxNyMsW.mjs";
import { a as Route$11 } from "./router-CzKjshf7.mjs";
// node_modules/.nitro/vite/services/ssr/assets/asset-Dzqzlpgq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AssetPage() {
	const { mint } = Route$11.useSearch();
	const [asset, setAsset] = (0, import_react.useState)(() => mint ? peekAsset(mint) : null);
	const [error, setError] = (0, import_react.useState)(null);
	const [history, setHistory] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!mint || mint === "SOL") return;
		const cached = peekAsset(mint);
		if (cached) setAsset(cached);
		else {
			setAsset(null);
			inspectMint({ data: { mint } }).then((result) => {
				if ("score" in result) setAsset(result);
				else setError(result.error);
			}).catch((err) => setError(err instanceof Error ? err.message : "Could not read this mint."));
		}
		fetchMintActivity({ data: { mint } }).then(setHistory).catch(() => setHistory(null));
	}, [mint]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/portfolio",
			className: "text-sm text-cyan",
			children: "Back to portfolio"
		}),
		!mint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Choose an asset from the portfolio."
		}) : null,
		mint === "SOL" && !asset ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Native SOL is scored inside a wallet scan."
		}) : null,
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-amber",
			children: error
		}) : null,
		!asset && mint && mint !== "SOL" && !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Loading the mint from Solana and Jupiter…"
		}) : null,
		asset ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetInvestigation, { asset })
		}) : null,
		history ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-semibold",
					children: "Recent mint transactions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-faint",
					children: history.note
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 grid gap-2",
					children: [history.signatures.slice(0, 8).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "font-mono text-xs text-cyan",
							href: `https://explorer.solana.com/tx/${row.signature}`,
							target: "_blank",
							rel: "noreferrer",
							children: short(row.signature, 6, 6)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: row.err ? "Failed" : when(row.blockTime)
						})]
					}, row.signature)), history.signatures.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted",
						children: "No signatures in the bounded window."
					}) : null]
				})
			]
		}) : null
	] });
}
export { AssetPage as component };
