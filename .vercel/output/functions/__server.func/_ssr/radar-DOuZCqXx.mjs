import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { o as short, t as Shell } from "./shell-C139Jpwq.mjs";
import { t as useSession } from "./store-BaUgc9zO.mjs";
import { s as fetchRadar } from "./api-Cr4m0fPz.mjs";
// node_modules/.nitro/vite/services/ssr/assets/radar-DOuZCqXx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	"Profiles",
	"Boosts",
	"Your high-risk scans",
	"Whale",
	"Liquidity alerts",
	"NFT alerts"
];
function RadarPage() {
	const history = useSession((s) => s.history);
	const [items, setItems] = (0, import_react.useState)([]);
	const [note, setNote] = (0, import_react.useState)("Loading the shared cache.");
	const [error, setError] = (0, import_react.useState)(null);
	const [filter, setFilter] = (0, import_react.useState)("Profiles");
	(0, import_react.useEffect)(() => {
		useSession.persist.rehydrate();
		fetchRadar().then((data) => {
			setItems(data.items);
			setNote(data.note);
			setError(data.error ?? null);
		}).catch((err) => setError(err instanceof Error ? err.message : "Radar failed"));
	}, []);
	const local = history.filter((item) => item.kind !== "wallet" && item.score != null && item.score < 50);
	const visible = filter === "Boosts" ? items.filter((item) => item.feed === "boost") : filter === "Profiles" ? items.filter((item) => item.feed === "profile") : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Live radar"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "What just appeared"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: note
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4 flex gap-2 overflow-x-auto pb-1",
			children: FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: filter === item ? "btn btn-primary shrink-0" : "btn btn-ghost shrink-0",
				onClick: () => setFilter(item),
				children: item
			}, item))
		}),
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-amber",
			children: error
		}) : null,
		filter === "Whale" || filter === "Liquidity alerts" || filter === "NFT alerts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-base font-semibold",
				children: "Not available"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "This filter needs a streaming indexer credential that is not configured. SOLSCAN will not invent whale prints, liquidity pulls, or NFT alerts."
			})]
		}) : null,
		filter === "Your high-risk scans" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "mt-4 grid gap-2",
			children: [local.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "text-sm text-muted",
				children: "No local scan on this device scored under 50."
			}) : null, local.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/scan",
				search: { q: item.address },
				className: "card flex items-center justify-between px-3 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm",
					children: item.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-faint",
					children: short(item.address)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-ember",
					children: item.score
				})]
			}) }, item.address))]
		}) : null,
		filter === "Profiles" || filter === "Boosts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "mt-4 grid gap-2",
			children: [visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "text-sm text-muted",
				children: "No rows in this feed right now."
			}) : null, visible.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "card px-3 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-xs",
							children: short(item.address, 8, 6)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/scan",
							search: { q: item.address },
							className: "text-sm text-cyan",
							children: "Scan"
						})]
					}),
					item.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: item.description
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "mt-2 inline-flex text-xs text-faint",
						href: item.url,
						target: "_blank",
						rel: "noreferrer",
						children: "DexScreener profile"
					})
				]
			}, `${item.feed}-${item.address}`))]
		}) : null
	] });
}
export { RadarPage as component };
