import { t as Shell } from "./shell-CdMYfjJi.mjs";
import { t as SearchForm } from "./search-hfOesWO1.mjs";
import { t as TokenExperience } from "./token-report-DjDdkZkq.mjs";
import { r as Route$3 } from "./router-By0uEXgQ.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/scan-CVn9KL4u.js
var import_jsx_runtime = require_jsx_runtime();
function ScanPage() {
	const { q } = Route$3.useSearch();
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
