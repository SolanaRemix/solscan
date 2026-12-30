import { s as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/wealth-Cu-tbo_w.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TokenIcon({ src, symbol }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	const safe = src && src.startsWith("https://") ? src : null;
	if (!safe || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ink font-mono text-xs text-cyan",
		children: symbol.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) || "?"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: safe,
		alt: "",
		width: 40,
		height: 40,
		referrerPolicy: "no-referrer",
		className: "size-10 shrink-0 rounded-full border border-line object-cover",
		onError: () => setFailed(true)
	});
}
function roundUsd(value) {
	return Math.round(value * 100) / 100;
}
/** Separate cross-checked token wealth from single-source estimates and NFT quotes. */
function splitWealth(assets) {
	let confirmed = 0;
	let estimated = 0;
	let verifiedCount = 0;
	let crossCount = 0;
	let lowCount = 0;
	let nftQuoted = 0;
	let nftCount = 0;
	let unpriced = 0;
	let anyToken = false;
	let covered = 0;
	let delta = 0;
	for (const asset of assets) {
		const usd = asset.valueUsd;
		if (usd == null || !Number.isFinite(usd)) {
			unpriced += 1;
			continue;
		}
		if (asset.kind === "nft") {
			nftQuoted += usd;
			nftCount += 1;
			continue;
		}
		anyToken = true;
		const level = asset.priceCheck?.level;
		if (level === "VERIFIED") {
			confirmed += usd;
			verifiedCount += 1;
		} else if (level === "CROSS-CHECKED") {
			confirmed += usd;
			crossCount += 1;
		} else {
			estimated += usd;
			lowCount += 1;
		}
		if (asset.price.change24h != null && asset.price.freshness === "live") {
			const change = asset.price.change24h;
			const denom = 1 + change / 100;
			if (Number.isFinite(denom) && denom !== 0) {
				covered += usd;
				delta += usd * (change / 100 / denom);
			}
		}
	}
	const tokenBook = confirmed + estimated;
	const changeReliable = tokenBook > 0 && covered / tokenBook >= .8;
	const change24hUsd = changeReliable ? roundUsd(delta) : null;
	const prior = tokenBook - delta;
	const change24hPct = changeReliable && prior !== 0 ? Math.round(delta / prior * 1e3) / 10 : null;
	return {
		tokenUsd: anyToken ? roundUsd(tokenBook) : null,
		confirmedUsd: roundUsd(confirmed),
		estimatedUsd: roundUsd(estimated),
		verifiedCount,
		crossCount,
		lowCount,
		nftQuotedUsd: roundUsd(nftQuoted),
		nftCount,
		unpriced,
		change24hUsd,
		change24hPct,
		changeReliable
	};
}
export { splitWealth as n, TokenIcon as t };
