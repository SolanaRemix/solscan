import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as short, t as Shell } from "./shell-2YTwhOF3.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/watch-C2Bduxm5.js
var import_jsx_runtime = require_jsx_runtime();
function WatchPage() {
	const watch = useSession((state) => state.watch);
	const toggleWatch = useSession((state) => state.toggleWatch);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Watchlist"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Mints saved on this device"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "This list lives in the browser. It does not alert you, and it is not an account."
		}),
		watch.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 grid gap-2",
			children: watch.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "card flex items-center justify-between gap-3 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/asset",
					search: { mint: item.mint },
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block truncate font-semibold",
						children: item.symbol
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block truncate text-xs text-muted",
						children: [
							item.name,
							" · ",
							short(item.mint, 4, 4)
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost shrink-0",
					onClick: () => toggleWatch(item),
					children: "Remove"
				})]
			}, item.mint))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "No mints yet. Open a token and choose Watch mint."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/scan",
			search: { q: "" },
			className: "btn btn-primary mt-4",
			children: "Scan a mint"
		})
	] });
}
export { WatchPage as component };
