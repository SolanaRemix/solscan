import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Shell } from "./shell-DLDPZbzJ.mjs";
// node_modules/.nitro/vite/services/ssr/assets/desk-Cd52efZG.js
var import_jsx_runtime = require_jsx_runtime();
var tools = [
	{
		to: "/",
		label: "Overview",
		detail: "Value, gauges, and the market tape."
	},
	{
		to: "/portfolio",
		label: "Portfolio",
		detail: "Every discovered holding and its buy/sell scale."
	},
	{
		to: "/security",
		label: "Security",
		detail: "Findings with evidence, not a promise of safety."
	},
	{
		to: "/scan",
		label: "Token scanner",
		detail: "Mint identity, authorities, and external notes."
	},
	{
		to: "/liquidity",
		label: "Liquidity",
		detail: "Reported depth versus position size. Locks are not assumed."
	},
	{
		to: "/nft",
		label: "NFTs",
		detail: "Collection stance. No invented sale price."
	},
	{
		to: "/wallet",
		label: "Accounts",
		detail: "Balance, empty accounts, and a short signature window."
	},
	{
		to: "/radar",
		label: "Market intelligence",
		detail: "Public program radar. Not a price forecast."
	},
	{
		to: "/watch",
		label: "Watchlist",
		detail: "Mints you save in this browser."
	},
	{
		to: "/sources",
		label: "Data sources",
		detail: "Which providers answered, and which are not configured."
	},
	{
		to: "/settings",
		label: "Settings",
		detail: "Read-only rules, fees, and install notes."
	},
	{
		to: "/admin",
		label: "System health",
		detail: "Operator page is read-only. No accounts are wired."
	}
];
function DeskPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Command"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Every working desk"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Each item opens a real screen. Missing providers stay marked not configured."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 grid gap-2 sm:grid-cols-2",
			children: tools.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolLink, {
				to: tool.to,
				label: tool.label,
				detail: tool.detail
			}) }, tool.to))
		})
	] });
}
function ToolLink({ to, label, detail }) {
	if (to === "/nft") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/nft",
		search: { q: "" },
		className: "card block min-h-20 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm text-muted",
			children: detail
		})]
	});
	if (to === "/wallet") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/wallet",
		search: { address: "" },
		className: "card block min-h-20 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm text-muted",
			children: detail
		})]
	});
	if (to === "/scan") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/scan",
		search: { q: "" },
		className: "card block min-h-20 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm text-muted",
			children: detail
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: "card block min-h-20 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm text-muted",
			children: detail
		})]
	});
}
export { DeskPage as component };
