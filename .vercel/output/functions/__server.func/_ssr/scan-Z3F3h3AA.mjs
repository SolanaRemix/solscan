import { t as Shell } from "./shell-2YTwhOF3.mjs";
import { t as SearchForm } from "./search-hfOesWO1.mjs";
import { t as TokenExperience } from "./token-report-D5a9cvFu.mjs";
import { r as Route$5 } from "./router-Bj3pYmR2.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/scan-Z3F3h3AA.js
var import_jsx_runtime = require_jsx_runtime();
function ScanPage() {
	const { q } = Route$5.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchForm, {
		initial: q,
		placeholder: "Mint, wallet, signature, or token name"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenExperience, {
			query: q,
			mode: "token"
		})
	})] });
}
export { ScanPage as component };
