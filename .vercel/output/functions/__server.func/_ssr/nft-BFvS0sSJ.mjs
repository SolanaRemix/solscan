import { t as Shell } from "./shell-C139Jpwq.mjs";
import { t as SearchForm } from "./search-hfOesWO1.mjs";
import { t as TokenExperience } from "./token-report-C8kUTKpz.mjs";
import { i as Route$5 } from "./router-B_2bweAR.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/nft-BFvS0sSJ.js
var import_jsx_runtime = require_jsx_runtime();
function NftPage() {
	const { q } = Route$5.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "NFT intelligence"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Keep, review, or avoid"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Paste an NFT mint. Floor price and royalties are shown only when a provider actually returns them. Nothing is listed for sale."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchForm, {
				initial: q,
				to: "/nft",
				placeholder: "NFT mint address"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenExperience, {
				query: q,
				mode: "nft"
			})
		})
	] });
}
export { NftPage as component };
