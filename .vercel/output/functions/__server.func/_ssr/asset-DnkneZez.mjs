import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { t as AssetInvestigation } from "./portfolio-view-CzUPVq72.mjs";
import { D as useWallet, O as when, a as fetchMintActivity, b as short, d as inspectMint, t as Shell } from "./shell-DLDPZbzJ.mjs";
import { r as peekAsset } from "./use-portfolio-B78Ff8DS.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { a as Route$11 } from "./router-DggBFtnb.mjs";
// node_modules/.nitro/vite/services/ssr/assets/asset-DnkneZez.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AssetPage() {
	const { mint } = Route$11.useSearch();
	const manual = useSession((s) => s.manualAddress);
	const { wallet } = useWallet();
	const owner = manual ?? wallet;
	const [asset, setAsset] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [history, setHistory] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!mint || mint === "SOL") return;
		let cancel = false;
		const cached = peekAsset(owner, mint);
		if (cached) {
			setAsset(cached);
			setError(null);
		} else {
			setAsset(null);
			inspectMint({ data: { mint } }).then((result) => {
				if (cancel) return;
				if ("score" in result) setAsset(result);
				else setError(result.error);
			}).catch((err) => {
				if (!cancel) setError(err instanceof Error ? err.message : "Could not read this mint.");
			});
		}
		fetchMintActivity({ data: { mint } }).then((rows) => {
			if (!cancel) setHistory(rows);
		}).catch(() => {
			if (!cancel) setHistory(null);
		});
		return () => {
			cancel = true;
		};
	}, [mint, owner]);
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
