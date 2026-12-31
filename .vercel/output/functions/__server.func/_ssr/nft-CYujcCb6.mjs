import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as useWallet, t as Shell } from "./shell-DLDPZbzJ.mjs";
import { t as SearchForm } from "./search-hfOesWO1.mjs";
import { t as TokenExperience } from "./token-report-CDuS_Ofm.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { a as usePortfolio, n as nftStance } from "./use-portfolio-B78Ff8DS.mjs";
import { i as Route$8 } from "./router-DggBFtnb.mjs";
// node_modules/.nitro/vite/services/ssr/assets/nft-CYujcCb6.js
var import_jsx_runtime = require_jsx_runtime();
function NftPage() {
	const { q } = Route$8.useSearch();
	const manual = useSession((s) => s.manualAddress);
	const { wallet } = useWallet();
	const address = manual ?? wallet;
	const scan = usePortfolio(address);
	const nfts = scan.report?.assets.filter((asset) => asset.kind === "nft") ?? [];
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
			children: "A quote is not a completed sale. Compressed NFTs are not listed unless a Helius DAS key is configured, and none is configured here. Nothing is listed for sale."
		}),
		address && nfts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-semibold",
					children: "In this wallet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-3",
					children: nfts.slice(0, 12).map((asset) => {
						const stance = nftStance(asset);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/asset",
							search: { mint: asset.mint },
							className: "block",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-medium",
									children: asset.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-amber",
									children: stance.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-faint",
									children: stance.reason
								})
							]
						}) }, asset.mint);
					})
				}),
				nfts.length > 12 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-faint",
					children: [nfts.length - 12, " more supply-1 assets were found. Open one from Portfolio."]
				}) : null
			]
		}) : address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: scan.phase === "loading" ? "Looking for supply-1 assets…" : "No supply-1 assets in the analyzed set."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Connect a wallet or paste an address on Overview to list holdings. You can still inspect one mint below."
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
