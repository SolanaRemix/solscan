import { s as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { t as Shell } from "./shell-2YTwhOF3.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { n as fetchHealth } from "./api-BzxNyMsW.mjs";
import { n as DENYLIST_WALLETS, t as DENYLIST_MINTS } from "./known-CG8QtSLK.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin-Bh3Se3eE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdminPage() {
	const history = useSession((s) => s.history);
	const [health, setHealth] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		useSession.persist.rehydrate();
		fetchHealth().then(setHealth).catch((err) => setError(err instanceof Error ? err.message : "Health check failed"));
	}, []);
	const tokens = history.filter((item) => item.kind !== "wallet").length;
	const wallets = history.filter((item) => item.kind === "wallet").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Operator status"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Not an authenticated admin console"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Account sign-in and server-side role checks are not enabled. Fee, denylist, and user-count controls stay read-only so a public page cannot retarget fees."
		}),
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-ember",
			children: error
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-4 grid gap-3 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					label: "RPC",
					value: health?.rpc.ok ? `Slot ${health.rpc.slot}` : "Down"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					label: "DexScreener",
					value: health?.dexscreener.ok ? "Up" : "Down"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					label: "RugCheck",
					value: health?.rugcheck.ok ? "Up" : "Down"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					label: "Scans on this device",
					value: String(tokens)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					label: "Wallet scans here",
					value: String(wallets)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					label: "Registered users",
					value: "UNKNOWN"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4 text-sm text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-fg",
					children: "Blocked controls"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 grid gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Role-based admin access: blocked. There is no signed-in operator role." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Global user, revenue, and audit counters: blocked. No shared database is attached." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Service fee editor: blocked. Fee is ",
							0,
							" lamports and the treasury is ",
							"unset",
							"."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Threat list editor: blocked. Embedded mints ",
							DENYLIST_MINTS.length,
							", wallets ",
							DENYLIST_WALLETS.length,
							"."
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3",
					children: "Device scan counts above are local browser history, not platform analytics."
				})
			]
		})
	] });
}
function Tile({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-faint",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 text-sm font-semibold",
			children: value
		})]
	});
}
export { AdminPage as component };
