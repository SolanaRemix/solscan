import { s as __toESM } from "../_runtime.mjs";
import { n as readPressure, r as resolveMediaUrl } from "./pressure-eEGhGT19.mjs";
import { b as short, m as money, w as unitPrice, x as signedPct } from "./shell-DLDPZbzJ.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/wealth-CxxZqklE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TokenIcon({ src, symbol }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	const safe = resolveMediaUrl(src);
	if (!safe || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ink font-mono text-xs text-cyan",
		"aria-label": `${symbol} image unavailable`,
		children: symbol.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) || "?"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: safe,
		alt: "",
		width: 40,
		height: 40,
		loading: "lazy",
		referrerPolicy: "no-referrer",
		className: "size-10 shrink-0 rounded-full border border-line object-cover",
		onError: () => setFailed(true)
	});
}
var WINDOWS = [
	{
		id: "5m",
		label: "5m"
	},
	{
		id: "1h",
		label: "1h"
	},
	{
		id: "6h",
		label: "6h"
	},
	{
		id: "24h",
		label: "24h"
	}
];
function WindowSwitch({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex gap-2",
		role: "tablist",
		"aria-label": "Pressure window",
		children: WINDOWS.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			role: "tab",
			"aria-selected": value === row.id,
			className: value === row.id ? "btn btn-primary min-h-11 px-3" : "btn btn-ghost min-h-11 px-3",
			onClick: () => onChange(row.id),
			children: row.label
		}, row.id))
	});
}
function PressureScale({ market, windowId, now }) {
	const reading = readPressure(market?.windows.find((row) => row.id === windowId), {
		updatedAt: market?.updatedAt ?? null,
		now
	});
	const live = reading.status === "signal";
	const label = reading.percent == null ? reading.phrase : `${Number.isInteger(reading.percent) ? reading.percent : reading.percent.toFixed(1)}% ${reading.phrase}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `font-mono text-xs ${tone(reading.phrase)}`,
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-faint",
					children: reading.windowLabel
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pressure-track mt-1",
				role: "meter",
				"aria-valuemin": 0,
				"aria-valuemax": 100,
				"aria-valuenow": reading.percent ?? void 0,
				"aria-label": reading.percent == null ? `${reading.phrase}. ${reading.windowLabel}. Not a prediction.` : `${reading.percent}% buy pressure. ${reading.windowLabel}. Market observation, not a prediction.`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: live || reading.status === "stale" ? "pressure-gradient" : "pressure-empty" }), reading.percent != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: reading.status === "stale" ? "pressure-marker is-stale" : "pressure-marker",
					style: { left: `${reading.percent}%` }
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 flex justify-between text-xs text-faint",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SELL" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "NEUTRAL" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "BUY" })
				]
			})
		]
	});
}
function tone(phrase) {
	if (phrase === "STRONG SELL" || phrase === "SELL") return "text-pink";
	if (phrase === "NEUTRAL") return "text-amber";
	if (phrase === "BUY" || phrase === "STRONG BUY") return "text-good";
	if (phrase === "STALE") return "text-amber";
	return "text-faint";
}
function HoldingRow({ asset, windowId, now }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const window = asset.market?.windows.find((row) => row.id === windowId);
	const reading = readPressure(window, {
		updatedAt: asset.market?.updatedAt ?? null,
		now
	});
	const change = asset.price.freshness === "unpriced" ? null : asset.price.change24h;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "glass p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenIcon, {
					src: asset.icon,
					symbol: asset.symbol
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-semibold",
									children: asset.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-xs text-muted",
									children: [
										asset.symbol,
										" · ",
										asset.balanceUi ?? "—"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono text-sm text-cyan",
										children: asset.valueUsd == null ? "—" : money(asset.valueUsd)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-faint",
										children: asset.priceCheck?.level ?? (asset.valueUsd == null ? "UNPRICED" : "SINGLE SOURCE")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-faint",
										children: asset.score.value == null ? "Score unknown" : `Score ${asset.score.value}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: change == null ? "text-xs text-faint" : change < 0 ? "text-xs text-ember" : "text-xs text-good",
										children: change == null ? "24h —" : signedPct(change)
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PressureScale, {
							market: asset.market,
							windowId,
							now
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-faint",
							children: [
								"Liquidity ",
								asset.metadata.liquidityUsd == null ? "UNAVAILABLE" : money(asset.metadata.liquidityUsd),
								" · exit quote unavailable"
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-ghost mt-2 w-full",
				"aria-expanded": open,
				onClick: () => setOpen((value) => !value),
				children: open ? "Hide details" : "Details"
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-2 grid grid-cols-2 gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Mint",
						value: short(asset.mint, 4, 4)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Price",
						value: asset.valueUsd == null ? "UNPRICED" : unitPrice(asset.price.usd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Market cap",
						value: asset.market?.mcap == null ? "—" : money(asset.market.mcap)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Liquidity",
						value: asset.metadata.liquidityUsd == null ? "—" : money(asset.metadata.liquidityUsd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Buy volume",
						value: reading.buy == null ? "—" : money(reading.buy)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Sell volume",
						value: reading.sell == null ? "—" : money(reading.sell)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Organic buy",
						value: window?.organicBuy == null ? "—" : money(window.organicBuy)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Organic sell",
						value: window?.organicSell == null ? "—" : money(window.organicSell)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Volume source",
						value: reading.source ?? "none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Updated",
						value: asset.market?.updatedAt ? new Date(asset.market.updatedAt).toLocaleTimeString() : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Security",
						value: asset.score.value == null ? "Unknown" : String(asset.score.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
						label: "Price check",
						value: asset.priceCheck?.level ?? (asset.valueUsd == null ? "UNPRICED" : "LOW CONFIDENCE")
					})
				]
			}) : null
		]
	});
}
function Detail({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-faint",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: "font-mono text-fg",
		children: value
	})] });
}
function roundUsd(value) {
	return Math.round(value * 100) / 100;
}
/** Separate cross-checked token wealth from single-source estimates and NFT quotes. */
function splitWealth(assets) {
	let confirmed = 0;
	let estimated = 0;
	let illiquid = 0;
	let disputed = 0;
	let suspicious = 0;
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
		if (asset.alerts.critical > 0) {
			suspicious += usd;
			continue;
		}
		const level = asset.priceCheck?.level;
		if (level === "VERIFIED") {
			confirmed += usd;
			verifiedCount += 1;
			anyToken = true;
		} else if (level === "CROSS-CHECKED") {
			confirmed += usd;
			crossCount += 1;
			anyToken = true;
		} else if (level === "LOW LIQUIDITY") illiquid += usd;
		else if (level === "PRICE DISPUTED") disputed += usd;
		else if (level === "STALE" || level === "UNPRICED") {
			unpriced += 1;
			continue;
		} else {
			estimated += usd;
			lowCount += 1;
			anyToken = true;
		}
		if ((level === "VERIFIED" || level === "CROSS-CHECKED" || level == null || level === "SINGLE SOURCE" || level === "LOW CONFIDENCE") && asset.price.change24h != null && asset.price.freshness === "live") {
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
		illiquidUsd: roundUsd(illiquid),
		disputedUsd: roundUsd(disputed),
		suspiciousUsd: roundUsd(suspicious),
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
export { splitWealth as a, WindowSwitch as i, PressureScale as n, TokenIcon as r, HoldingRow as t };
