// node_modules/.nitro/vite/services/ssr/assets/pressure-eEGhGT19.js
/** Turn a metadata image into an https URL. Rejects credentials and non-https schemes. */
function resolveMediaUrl(value) {
	if (typeof value !== "string") return null;
	const raw = value.trim();
	if (!raw) return null;
	let https = null;
	if (raw.startsWith("ipfs://")) {
		const path = raw.slice(7).replace(/^ipfs\//, "");
		if (!path || path.includes("..") || path.includes(" ")) return null;
		https = `https://ipfs.io/ipfs/${path}`;
	} else if (raw.startsWith("ar://")) {
		const id = raw.slice(5);
		if (!/^[A-Za-z0-9_-]{32,}$/.test(id)) return null;
		https = `https://arweave.net/${id}`;
	} else if (raw.startsWith("https://")) https = raw;
	else return null;
	try {
		const url = new URL(https);
		if (url.protocol !== "https:" || url.username || url.password) return null;
		return url.toString();
	} catch {
		return null;
	}
}
var STALE_MS = 9e5;
var SPECS = [
	{
		id: "5m",
		label: "5 MIN",
		field: "stats5m"
	},
	{
		id: "1h",
		label: "1 HOUR",
		field: "stats1h"
	},
	{
		id: "6h",
		label: "6 HOUR",
		field: "stats6h"
	},
	{
		id: "24h",
		label: "24 HOUR",
		field: "stats24h"
	}
];
function finite(value) {
	if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
	return value;
}
function marketTape(token, observedAt) {
	if (!token) return null;
	const windows = [];
	for (const spec of SPECS) {
		if (!Object.prototype.hasOwnProperty.call(token, spec.field)) continue;
		const stats = token[spec.field];
		if (stats == null || typeof stats !== "object") {
			windows.push({
				id: spec.id,
				label: spec.label,
				present: false,
				buy: null,
				sell: null,
				organicBuy: null,
				organicSell: null
			});
			continue;
		}
		windows.push({
			id: spec.id,
			label: spec.label,
			present: true,
			buy: finite(stats.buyVolume),
			sell: finite(stats.sellVolume),
			organicBuy: finite(stats.buyOrganicVolume),
			organicSell: finite(stats.sellOrganicVolume)
		});
	}
	return {
		mcap: finite(token.mcap),
		fdv: finite(token.fdv),
		updatedAt: typeof token.updatedAt === "string" ? token.updatedAt : null,
		observedAt,
		windows
	};
}
function usable(value) {
	if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
	return value;
}
function pairSource(window) {
	const organicBuy = usable(window.organicBuy);
	const organicSell = usable(window.organicSell);
	if (organicBuy != null && organicSell != null) return {
		source: "organic",
		buy: organicBuy,
		sell: organicSell
	};
	const buy = usable(window.buy);
	const sell = usable(window.sell);
	if (buy != null && sell != null) return {
		source: "total",
		buy,
		sell
	};
	return {
		source: null,
		buy: null,
		sell: null
	};
}
function bandFor(percent) {
	if (percent <= 20) return "strong-sell";
	if (percent <= 40) return "sell";
	if (percent <= 60) return "neutral";
	if (percent <= 80) return "buy";
	return "strong-buy";
}
function phraseFor(band) {
	if (band === "strong-sell") return "STRONG SELL";
	if (band === "sell") return "SELL";
	if (band === "neutral") return "NEUTRAL";
	if (band === "buy") return "BUY";
	return "STRONG BUY";
}
function blank(status, label, id) {
	return {
		status,
		percent: null,
		band: null,
		phrase: status === "no-activity" ? "NO ACTIVITY" : "NO SIGNAL",
		windowId: id,
		windowLabel: label,
		source: null,
		buy: null,
		sell: null
	};
}
function readPressure(window, options) {
	const label = window?.label ?? "—";
	const id = window?.id ?? null;
	if (!window?.present) return blank("no-signal", label, id);
	const picked = pairSource(window);
	if (picked.source == null || picked.buy == null || picked.sell == null) return blank("no-signal", label, id);
	if (picked.buy === 0 && picked.sell === 0) return {
		status: "no-activity",
		percent: null,
		band: null,
		phrase: "NO ACTIVITY",
		windowId: id,
		windowLabel: label,
		source: picked.source,
		buy: 0,
		sell: 0
	};
	const total = picked.buy + picked.sell;
	const raw = picked.buy / total * 100;
	if (!Number.isFinite(raw)) return blank("no-signal", label, id);
	const percent = Math.round(raw * 10) / 10;
	const band = bandFor(percent);
	const updated = options.updatedAt ? new Date(options.updatedAt).getTime() : NaN;
	const stale = Number.isFinite(updated) && options.now - updated > (options.staleAfterMs ?? STALE_MS);
	return {
		status: stale ? "stale" : "signal",
		percent,
		band,
		phrase: stale ? "STALE" : phraseFor(band),
		windowId: id,
		windowLabel: label,
		source: picked.source,
		buy: picked.buy,
		sell: picked.sell
	};
}
export { readPressure as n, resolveMediaUrl as r, marketTape as t };
