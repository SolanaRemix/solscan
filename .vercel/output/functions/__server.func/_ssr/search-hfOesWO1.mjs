import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Search } from "../_libs/lucide-react.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/search-hfOesWO1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SearchForm({ initial = "", to = "/scan", placeholder, param = "q" }) {
	const navigate = useNavigate();
	const [value, setValue] = (0, import_react.useState)(initial);
	(0, import_react.useEffect)(() => setValue(initial), [initial]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-2 sm:flex-row",
		onSubmit: (event) => {
			event.preventDefault();
			const next = value.trim();
			if (!next) return;
			if (to === "/wallet") navigate({
				to: "/wallet",
				search: { address: next }
			});
			else if (to === "/nft") navigate({
				to: "/nft",
				search: { q: next }
			});
			else navigate({
				to: "/scan",
				search: param === "address" ? { q: next } : { q: next }
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "sr-only",
				htmlFor: "solscan-q",
				children: placeholder
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "solscan-q",
				className: "field",
				value,
				placeholder,
				autoCapitalize: "off",
				autoCorrect: "off",
				spellCheck: false,
				onChange: (event) => setValue(event.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				className: "btn btn-primary shrink-0",
				type: "submit",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4" }), "Scan"]
			})
		]
	});
}
export { SearchForm as t };
