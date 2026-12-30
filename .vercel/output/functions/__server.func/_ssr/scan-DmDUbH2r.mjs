import { a as RECOGNIZED_MINTS, n as DENYLIST_WALLETS, t as DENYLIST_MINTS } from "./known-CG8QtSLK.mjs";
import { a as getSignatures, c as isoNow, l as rpc, t as cached } from "./rpc.server-BPD1N4b4.mjs";
import { t as marketTape } from "./pressure-19hgSrnX.mjs";
import { i as getPrices, n as asAddress, r as discoverWallet, t as WSOL } from "./discover-DfzYJ4uy.mjs";
// node_modules/.nitro/vite/services/ssr/assets/scan-DmDUbH2r.js
var SEARCH = "https://lite-api.jup.ag/tokens/v2/search";
var memory = /* @__PURE__ */ new Map();
var TTL = 12e4;
function readCachedToken(mint) {
	const hit = memory.get(mint);
	if (!hit || Date.now() - hit.at > TTL) return void 0;
	return hit.token;
}
async function getTokenMetas(mints) {
	const tokens = /* @__PURE__ */ new Map();
	const missing = [];
	for (const mint of mints) {
		const hit = readCachedToken(mint);
		if (hit === void 0) missing.push(mint);
		else if (hit) tokens.set(mint, hit);
	}
	if (!missing.length) return { tokens };
	let error;
	for (let i = 0; i < missing.length; i += 50) {
		const batch = missing.slice(i, i + 50);
		const key = `jup-meta:${batch.slice().sort().join(",")}`;
		try {
			const rows = await cached(key, TTL, () => fetchTokens(batch));
			const seen = /* @__PURE__ */ new Set();
			for (const row of rows) {
				if (!row?.id) continue;
				seen.add(row.id);
				memory.set(row.id, {
					at: Date.now(),
					token: row
				});
				tokens.set(row.id, row);
			}
			for (const mint of batch) if (!seen.has(mint) && readCachedToken(mint) === void 0) memory.set(mint, {
				at: Date.now(),
				token: null
			});
		} catch (err) {
			error = err instanceof Error ? err.message : "Jupiter token search failed";
		}
	}
	return {
		tokens,
		error
	};
}
async function fetchTokens(mints) {
	const url = `${SEARCH}?query=${encodeURIComponent(mints.join(","))}`;
	const res = await fetch(url, {
		signal: AbortSignal.timeout(12e3),
		headers: { accept: "application/json" }
	});
	if (!res.ok) throw new Error(`Jupiter Token API V2 HTTP ${res.status}`);
	const json = await res.json();
	if (!Array.isArray(json)) throw new Error("Jupiter Token API V2 returned an unexpected payload");
	return json;
}
function metaObservedAt() {
	return isoNow();
}
var THIN = 1e4;
var DEEP = 25e4;
function classifyPrice(input) {
	if (input.jupiterUsd == null || !Number.isFinite(input.jupiterUsd) || input.jupiterUsd <= 0) return {
		level: "UNPRICED",
		reason: "No usable Jupiter price was returned for this mint."
	};
	if (!input.jupiterFresh) return {
		level: "STALE",
		reason: "The Jupiter quote is older than the freshness window."
	};
	const other = input.otherUsd;
	const otherName = input.otherName ?? "the second source";
	const liquidity = input.liquidityUsd;
	if (other != null && Number.isFinite(other) && other > 0) {
		const gap = Math.abs(input.jupiterUsd - other) / Math.max(input.jupiterUsd, other);
		if (gap > .08) return {
			level: "PRICE DISPUTED",
			reason: `Jupiter and ${otherName} differ by ${Math.round(gap * 100)}%. Neither price is used as confirmed wealth.`
		};
		if (liquidity != null && liquidity < THIN) return {
			level: "LOW LIQUIDITY",
			reason: `Prices are close, but reported liquidity is under $${THIN.toLocaleString()}. The quote is not treated as reliable.`
		};
		if (gap <= .02 && (liquidity ?? 0) >= DEEP) return {
			level: "VERIFIED",
			reason: `Jupiter and ${otherName} agree, with at least $250k reported liquidity.`
		};
		if (gap <= .05 && (liquidity ?? 0) >= THIN) return {
			level: "CROSS-CHECKED",
			reason: `Jupiter and ${otherName} agree within 5%, with reported liquidity of at least $10k.`
		};
		if (liquidity == null) return {
			level: "LOW CONFIDENCE",
			reason: "Two prices are close, but liquidity was not reported, so this is not confirmed wealth."
		};
		return {
			level: "LOW CONFIDENCE",
			reason: `Prices differ by ${Math.round(gap * 100)}%. This is not confirmed wealth.`
		};
	}
	if (liquidity != null && liquidity < THIN) return {
		level: "LOW LIQUIDITY",
		reason: "Only Jupiter priced this mint, and reported liquidity is under $10k."
	};
	return {
		level: "SINGLE SOURCE",
		reason: "Only Jupiter priced this mint. A single quote is an estimate, not confirmed wealth."
	};
}
async function dexPrice(mint) {
	return cached(`dex-price:${mint}`, 45e3, () => load$1(mint));
}
async function load$1(mint) {
	const observedAt = isoNow();
	try {
		const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`, { signal: AbortSignal.timeout(8e3) });
		if (!res.ok) return {
			usd: null,
			observedAt,
			error: `DexScreener HTTP ${res.status}`
		};
		const best = ((await res.json()).pairs ?? []).filter((pair) => pair.chainId === "solana" && pair.priceUsd).sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
		const usd = best ? Number(best.priceUsd) : null;
		return {
			usd: usd != null && Number.isFinite(usd) ? usd : null,
			observedAt
		};
	} catch (err) {
		return {
			usd: null,
			observedAt,
			error: err instanceof Error ? err.message : "DexScreener failed"
		};
	}
}
async function geckoPrice(mint) {
	return cached(`gecko-price:${mint}`, 45e3, () => load(mint));
}
async function load(mint) {
	const observedAt = isoNow();
	try {
		const res = await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${mint}`, {
			headers: { accept: "application/json" },
			signal: AbortSignal.timeout(8e3)
		});
		if (!res.ok) return {
			usd: null,
			observedAt,
			error: `GeckoTerminal HTTP ${res.status}`
		};
		const json = await res.json();
		const usd = Number(json.data?.attributes?.price_usd);
		return {
			usd: Number.isFinite(usd) && usd > 0 ? usd : null,
			observedAt
		};
	} catch (err) {
		return {
			usd: null,
			observedAt,
			error: err instanceof Error ? err.message : "GeckoTerminal failed"
		};
	}
}
var SAFE = BigInt(Number.MAX_SAFE_INTEGER);
/** USD from a raw token amount. Price is the only float; the balance stays an integer. */
function usdFromRaw(raw, decimals, priceUsd) {
	if (raw < 0n || decimals < 0 || decimals > 18 || !Number.isFinite(priceUsd) || priceUsd < 0) return null;
	if (priceUsd === 0 || raw === 0n) return 0;
	const priceMicro = BigInt(Math.round(priceUsd * 1e6));
	const denom = 10n ** BigInt(decimals);
	const micro = (raw * priceMicro + denom / 2n) / denom;
	if (micro > SAFE) return null;
	const dollars = Number(micro) / 1e6;
	return Number.isFinite(dollars) ? dollars : null;
}
function estimatedUsd(row) {
	if (row.decimals == null || row.priceUsd == null) return null;
	return usdFromRaw(row.raw, row.decimals, row.priceUsd);
}
/** Rank by priced USD value. Raw token amounts are not comparable across decimals. */
function rankHoldings(rows, limit) {
	const decorated = rows.map((row) => ({
		row,
		value: estimatedUsd(row)
	}));
	decorated.sort((a, b) => {
		if (a.value != null && b.value != null && a.value !== b.value) return b.value - a.value;
		if (a.value != null && b.value == null) return -1;
		if (a.value == null && b.value != null) return 1;
		if (a.row.recognized !== b.row.recognized) return a.row.recognized ? -1 : 1;
		return a.row.mint < b.row.mint ? -1 : a.row.mint > b.row.mint ? 1 : 0;
	});
	const cap = Math.max(0, limit);
	return {
		selected: decorated.slice(0, cap).map((item) => item.row),
		remaining: decorated.slice(cap).map((item) => item.row)
	};
}
var AUTHORITY = "Token authority";
var EXTENSIONS = "Token extensions";
var HOLDERS = "Holder concentration";
var LIQUIDITY = "Liquidity";
var METADATA = "Metadata";
var DEVELOPER = "Creator history";
var BEHAVIOR = "Trading behavior";
var THREAT = "Threat list";
function finding(partial) {
	return {
		confidence: partial.confidence ?? .8,
		...partial
	};
}
function analyzeAsset(input) {
	if (input.kind === "native") return nativeFindings(input);
	const out = [];
	if (DENYLIST_MINTS.includes(input.mint) || (input.devAddress ? DENYLIST_WALLETS.includes(input.devAddress) : false)) out.push(finding({
		id: "threat-denylist",
		mint: input.mint,
		category: THREAT,
		severity: "CRITICAL",
		confidence: .95,
		evidence: "This mint or the reported developer address is on SOLSCAN's sourced denylist.",
		source: "SOLSCAN denylist",
		observedAt: input.observedAt,
		action: "Treat the position as hostile until you verify it out of band. Do not rely on the rest of the score.",
		impact: -100
	}));
	if (!input.onchainOk) {
		out.push(finding({
			id: "chain-unread",
			mint: input.mint,
			category: AUTHORITY,
			severity: "INFORMATIONAL",
			confidence: .4,
			evidence: "The mint account was not read at finalized commitment. Authorities and extensions are UNKNOWN, not safe.",
			source: "Solana RPC",
			observedAt: input.observedAt,
			action: "Retry the scan before treating this asset as reviewed.",
			impact: 0
		}));
		return out.concat(marketFindings(input));
	}
	const mintOn = Boolean(input.mintAuthority);
	const freezeOn = Boolean(input.freezeAuthority);
	if (input.recognized && (mintOn || freezeOn)) out.push(finding({
		id: "authority-issuer",
		mint: input.mint,
		category: AUTHORITY,
		severity: "INFORMATIONAL",
		confidence: .9,
		evidence: `Issuer authorities are still set (mint ${mintOn ? "active" : "revoked"}, freeze ${freezeOn ? "active" : "revoked"}). This asset is on the embedded recognized list, so the authority is expected and is not treated as a rug signal.`,
		source: "Solana RPC getMultipleAccounts, finalized",
		observedAt: input.observedAt,
		action: "Confirm you hold the canonical mint, not a look-alike symbol.",
		impact: -8
	}));
	else {
		if (mintOn) out.push(finding({
			id: "mint-authority-active",
			mint: input.mint,
			category: AUTHORITY,
			severity: "HIGH",
			confidence: .95,
			evidence: `Mint authority is active: ${input.mintAuthority}. New supply can still be created.`,
			source: "Solana RPC getMultipleAccounts, finalized",
			observedAt: input.observedAt,
			action: "Do not treat supply as fixed.",
			impact: -38
		}));
		if (freezeOn) out.push(finding({
			id: "freeze-authority-active",
			mint: input.mint,
			category: AUTHORITY,
			severity: "HIGH",
			confidence: .95,
			evidence: `Freeze authority is active: ${input.freezeAuthority}. The holder can freeze token accounts.`,
			source: "Solana RPC getMultipleAccounts, finalized",
			observedAt: input.observedAt,
			action: "Assume transfers can be frozen.",
			impact: -28
		}));
	}
	for (const ext of input.extensions) {
		if (ext.concern === "none") continue;
		const severity = ext.concern === "high" ? "HIGH" : "LOW";
		out.push(finding({
			id: `ext-${ext.name}`,
			mint: input.mint,
			category: EXTENSIONS,
			severity,
			confidence: .9,
			evidence: ext.summary,
			source: "Solana RPC parsed Token-2022 extensions",
			observedAt: input.observedAt,
			action: "Read the extension before sending or selling this asset.",
			impact: ext.concern === "high" ? -32 : -14
		}));
	}
	if (input.topHoldersPct == null) out.push(finding({
		id: "holders-unknown",
		mint: input.mint,
		category: HOLDERS,
		severity: "INFORMATIONAL",
		confidence: .45,
		evidence: "Holder concentration was not returned. Missing holder data is UNKNOWN, not a dispersed holder base.",
		source: "Jupiter Token API V2",
		observedAt: input.observedAt,
		action: "Open the full token investigation before sizing a position.",
		impact: 0
	}));
	else if (input.topHoldersPct >= 80) out.push(finding({
		id: "holders-extreme",
		mint: input.mint,
		category: HOLDERS,
		severity: "HIGH",
		confidence: .7,
		evidence: `Reported top-holder share is ${input.topHoldersPct.toFixed(1)}%${input.holderCount != null ? ` across about ${input.holderCount.toLocaleString()} holders` : ""}. Pools can sit inside this figure. It is not proof of one owner.`,
		source: "Jupiter Token API V2 audit.topHoldersPercentage",
		observedAt: input.observedAt,
		action: "Treat exit liquidity as fragile.",
		impact: -40
	}));
	else if (input.topHoldersPct >= 60) out.push(finding({
		id: "holders-high",
		mint: input.mint,
		category: HOLDERS,
		severity: "MEDIUM",
		confidence: .65,
		evidence: `Reported top-holder share is ${input.topHoldersPct.toFixed(1)}%. This can include liquidity pools.`,
		source: "Jupiter Token API V2 audit.topHoldersPercentage",
		observedAt: input.observedAt,
		action: "Check who the largest accounts are before trusting depth.",
		impact: -22
	}));
	if (input.metadataStatus === "unavailable") out.push(finding({
		id: "meta-unavailable",
		mint: input.mint,
		category: METADATA,
		severity: "INFORMATIONAL",
		confidence: .4,
		evidence: "Jupiter Token API did not answer for this mint. Name and icon were not verified.",
		source: "Jupiter Token API V2",
		observedAt: input.observedAt,
		action: "Do not fill the name in from a symbol you typed.",
		impact: 0
	}));
	else if (input.metadataStatus === "missing" && !input.recognized) out.push(finding({
		id: "meta-missing",
		mint: input.mint,
		category: METADATA,
		severity: "LOW",
		confidence: .75,
		evidence: "No Jupiter token record exists for this mint. The icon and name are unknown. Unlisted is not the same as a confirmed scam.",
		source: "Jupiter Token API V2",
		observedAt: input.observedAt,
		action: "Identify the asset by mint address only.",
		impact: -16
	}));
	if (input.devMints != null && input.devMints >= 25 && input.verifiedByProvider !== true && !input.recognized && (input.liquidityUsd ?? 0) < 5e4) out.push(finding({
		id: "creator-repeat",
		mint: input.mint,
		category: DEVELOPER,
		severity: "MEDIUM",
		confidence: .55,
		evidence: `Jupiter reports the developer address ${input.devAddress ?? "unknown"} on ${input.devMints} mints, and this token is unverified with liquidity ${input.liquidityUsd == null ? "unknown" : `$${Math.round(input.liquidityUsd).toLocaleString()}`}. Repeat deployment is a history signal, not proof of fraud.`,
		source: "Jupiter Token API V2 audit.devMints",
		observedAt: input.observedAt,
		action: "Review the developer address before adding size.",
		impact: -24
	}));
	if (input.liquidityUsd == null) out.push(finding({
		id: "liquidity-unknown",
		mint: input.mint,
		category: LIQUIDITY,
		severity: "INFORMATIONAL",
		confidence: .45,
		evidence: "No liquidity figure was returned. That is unverified liquidity, not a measured pool.",
		source: "Jupiter Token API V2",
		observedAt: input.observedAt,
		action: "Do not assume you can sell this size.",
		impact: 0
	}));
	else if (!input.recognized && input.liquidityUsd < 1e4) out.push(finding({
		id: "liquidity-low",
		mint: input.mint,
		category: LIQUIDITY,
		severity: input.liquidityUsd < 1e3 ? "MEDIUM" : "LOW",
		confidence: .7,
		evidence: `Reported aggregated liquidity is $${Math.round(input.liquidityUsd).toLocaleString()}. This is a market estimate, not an executable quote.`,
		source: "Jupiter Token API V2 liquidity",
		observedAt: input.observedAt,
		action: "Size any sale below the displayed depth.",
		impact: input.liquidityUsd < 1e3 ? -28 : -14
	}));
	const thin = input.liquidityUsd != null && input.liquidityUsd < 2e3;
	const concentrated = (input.topHoldersPct ?? 0) >= 70;
	if (!input.recognized && mintOn && freezeOn && (thin || concentrated)) out.push(finding({
		id: "rug-pattern",
		mint: input.mint,
		category: BEHAVIOR,
		severity: "HIGH",
		confidence: .6,
		evidence: `Possible rug-pull pattern: mint and freeze authorities are both active, and ${thin ? "reported liquidity is under $2,000" : "reported top-holder share is at least 70%"}. This is a pattern match, not a confirmed rug.`,
		source: "SOLSCAN rules on RPC authorities and Jupiter market fields",
		observedAt: input.observedAt,
		action: "Do not treat the token as exit-ready.",
		impact: -36
	}));
	const buy = input.buyVolume24h;
	const sell = input.sellVolume24h;
	const organic = (input.organicBuy24h ?? 0) + (input.organicSell24h ?? 0);
	const printed = (buy ?? 0) + (sell ?? 0);
	if (buy != null && sell != null && printed > 25e3 && (input.liquidityUsd ?? 1e400) < 25e4 && organic / printed < .1) out.push(finding({
		id: "wash-pattern",
		mint: input.mint,
		category: BEHAVIOR,
		severity: "MEDIUM",
		confidence: .5,
		evidence: `24h printed volume is $${Math.round(printed).toLocaleString()} while organic volume is $${Math.round(organic).toLocaleString()} (${(organic / printed * 100).toFixed(1)}%). Symmetric inorganic volume can be wash trading or a reporting artifact. It is not proof.`,
		source: "Jupiter Token API V2 stats24h",
		observedAt: input.observedAt,
		action: "Discount the volume when judging demand.",
		impact: -18
	}));
	else if (input.priceChange24h != null && Math.abs(input.priceChange24h) >= 60 && (input.liquidityUsd ?? 0) < 25e3) out.push(finding({
		id: "abnormal-move",
		mint: input.mint,
		category: BEHAVIOR,
		severity: "MEDIUM",
		confidence: .55,
		evidence: `Price change over 24h is ${input.priceChange24h.toFixed(1)}% with reported liquidity under $25,000. A large move on thin liquidity is abnormal; it is not by itself manipulation.`,
		source: "Jupiter Price API V3 priceChange24h",
		observedAt: input.observedAt,
		action: "Recheck the price before acting. The figure is not an executable quote.",
		impact: -16
	}));
	if (input.kind === "nft") out.push(finding({
		id: "nft-unpriced-floor",
		mint: input.mint,
		category: LIQUIDITY,
		severity: "INFORMATIONAL",
		confidence: .9,
		evidence: "Supply and decimals match a 1-of-1. SOLSCAN does not invent an NFT floor. Value stays unpriced unless Jupiter returned a token price.",
		source: "Solana RPC mint supply",
		observedAt: input.observedAt,
		action: "Use a marketplace you trust if you need a floor. Do not read a missing price as zero.",
		impact: 0
	}));
	return out.concat(marketFindings(input)).filter((row, index, all) => all.findIndex((item) => item.id === row.id) === index);
}
function marketFindings(input) {
	if (input.priceChange24h == null && input.metadataStatus === "missing") return [];
	return [];
}
function nativeFindings(input) {
	return [finding({
		id: "native-sol",
		mint: input.mint,
		category: AUTHORITY,
		severity: "INFORMATIONAL",
		confidence: .99,
		evidence: "Native SOL is the network asset. It has no mint authority and no freeze authority.",
		source: "Solana RPC getBalance, finalized",
		observedAt: input.observedAt,
		action: "Keep a fee reserve. This score does not cover tokens sitting next to it.",
		impact: 0
	})];
}
var WEIGHTS = [
	{
		id: "authority",
		label: "Token authority",
		weight: .26
	},
	{
		id: "extensions",
		label: "Token extensions",
		weight: .12
	},
	{
		id: "holders",
		label: "Holder concentration",
		weight: .16
	},
	{
		id: "liquidity",
		label: "Liquidity",
		weight: .16
	},
	{
		id: "metadata",
		label: "Metadata",
		weight: .08
	},
	{
		id: "developer",
		label: "Creator history",
		weight: .1
	},
	{
		id: "behavior",
		label: "Trading behavior",
		weight: .12
	}
];
function classification(value) {
	if (value >= 90) return "Low detected risk";
	if (value >= 75) return "Moderate-low risk";
	if (value >= 50) return "Elevated risk";
	if (value >= 25) return "High risk";
	return "Critical risk";
}
function clamp$1(n) {
	return Math.max(0, Math.min(100, Math.round(n)));
}
function scoreFromRules(input) {
	const findings = analyzeAsset(input);
	if (findings.some((row) => row.id === "threat-denylist")) return {
		findings,
		score: {
			value: 0,
			classification: "Critical risk",
			confidence: .95,
			coverage: 1,
			breakdown: WEIGHTS.map((row) => ({
				id: row.id,
				label: row.label,
				status: "scored",
				score: row.id === "authority" ? 0 : null
			})).map((row) => row.id === "authority" ? row : {
				...row,
				status: "unknown"
			})
		}
	};
	if (!input.onchainOk && input.kind !== "native") return {
		findings,
		score: {
			value: null,
			classification: "Incomplete",
			confidence: .2,
			coverage: 0,
			breakdown: WEIGHTS.map((row) => ({
				id: row.id,
				label: row.label,
				status: "unknown",
				score: null
			}))
		}
	};
	const categories = categoriesFor(input, findings);
	let weight = 0;
	let acc = 0;
	let confidence = 0;
	for (const row of categories) {
		const spec = WEIGHTS.find((item) => item.id === row.id);
		if (!spec || row.status !== "scored" || row.score == null) continue;
		weight += spec.weight;
		acc += spec.weight * row.score;
		confidence += spec.weight * confidenceFor(row.id, input);
	}
	const total = WEIGHTS.reduce((sum, row) => sum + row.weight, 0);
	if (weight === 0) return {
		findings,
		score: {
			value: null,
			classification: "Incomplete",
			confidence: .2,
			coverage: 0,
			breakdown: categories
		}
	};
	const value = clamp$1(acc / weight);
	return {
		findings,
		score: {
			value,
			classification: classification(value),
			confidence: Math.round(confidence / weight * 100) / 100,
			coverage: Math.round(weight / total * 100) / 100,
			breakdown: categories
		}
	};
}
function confidenceFor(id, input) {
	if (id === "authority" || id === "extensions") return input.kind === "native" ? .99 : .95;
	if (id === "holders" || id === "developer" || id === "behavior") return .62;
	if (id === "liquidity") return .7;
	return .8;
}
function categoriesFor(input, findings) {
	const hit = (id) => findings.filter((row) => row.category === labelOf(id) && row.impact !== 0);
	const worst = (id, neutral) => {
		return clamp$1(neutral + hit(id).reduce((sum, row) => sum + row.impact, 0));
	};
	return [
		input.kind === "native" ? {
			id: "authority",
			label: "Token authority",
			status: "scored",
			score: 98
		} : {
			id: "authority",
			label: "Token authority",
			status: "scored",
			score: worst("authority", 100)
		},
		input.kind === "native" ? {
			id: "extensions",
			label: "Token extensions",
			status: "scored",
			score: 100
		} : input.program === "unknown" ? {
			id: "extensions",
			label: "Token extensions",
			status: "unknown",
			score: null
		} : {
			id: "extensions",
			label: "Token extensions",
			status: "scored",
			score: worst("extensions", input.program === "token-2022" ? 94 : 100)
		},
		input.topHoldersPct == null ? {
			id: "holders",
			label: "Holder concentration",
			status: "unknown",
			score: null
		} : {
			id: "holders",
			label: "Holder concentration",
			status: "scored",
			score: worst("holders", 100)
		},
		input.kind === "native" ? {
			id: "liquidity",
			label: "Liquidity",
			status: "scored",
			score: 96
		} : input.liquidityUsd == null ? {
			id: "liquidity",
			label: "Liquidity",
			status: "unknown",
			score: null
		} : {
			id: "liquidity",
			label: "Liquidity",
			status: "scored",
			score: worst("liquidity", input.recognized ? 96 : 100)
		},
		input.kind === "native" || input.recognized || input.metadataStatus === "ok" ? {
			id: "metadata",
			label: "Metadata",
			status: "scored",
			score: worst("metadata", 100)
		} : input.metadataStatus === "unavailable" ? {
			id: "metadata",
			label: "Metadata",
			status: "unknown",
			score: null
		} : {
			id: "metadata",
			label: "Metadata",
			status: "scored",
			score: worst("metadata", 100)
		},
		input.kind === "native" ? {
			id: "developer",
			label: "Creator history",
			status: "scored",
			score: 100
		} : input.devMints == null ? {
			id: "developer",
			label: "Creator history",
			status: "unknown",
			score: null
		} : {
			id: "developer",
			label: "Creator history",
			status: "scored",
			score: worst("developer", input.devMints > 0 && input.devMints < 25 ? 88 : 96)
		},
		!(findings.some((row) => row.category === "Trading behavior" && row.impact !== 0) || input.priceChange24h != null || input.buyVolume24h != null) ? {
			id: "behavior",
			label: "Trading behavior",
			status: "unknown",
			score: null
		} : {
			id: "behavior",
			label: "Trading behavior",
			status: "scored",
			score: worst("behavior", 92)
		}
	];
}
function labelOf(id) {
	return WEIGHTS.find((row) => row.id === id)?.label ?? id;
}
function clamp(n) {
	return Math.max(0, Math.min(100, Math.round(n)));
}
function scorePortfolio(assets) {
	if (!assets.length) return {
		status: "empty",
		value: null,
		classification: "No assets to score",
		confidence: 0,
		coverage: 0,
		notes: ["This address has no SOL and no non-zero token accounts in the scan."],
		components: []
	};
	const scored = assets.filter((asset) => asset.score.value != null);
	const priced = scored.filter((asset) => asset.valueUsd != null && asset.valueUsd > 0);
	const pricedUsd = priced.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
	const coverage = assets.length ? scored.length / assets.length : 0;
	const notes = ["Portfolio score is value-weighted. It is not the average of token scores.", "Unpriced assets are excluded from the weight and are not treated as safe."];
	if (!priced.length || coverage < .5) return {
		status: "incomplete",
		value: null,
		classification: "INCOMPLETE ANALYSIS",
		confidence: Math.round(coverage * 40) / 100,
		coverage: Math.round(coverage * 100) / 100,
		notes: [...notes, priced.length ? "Fewer than half of the assets produced a score, so the rollup is withheld." : "No priced, scored assets were available, so a value-weighted score would be invented."],
		components: [{
			id: "coverage",
			label: "Data coverage",
			detail: `${scored.length} of ${assets.length} assets scored.`
		}, {
			id: "unpriced",
			label: "Unpriced exposure",
			detail: `${assets.filter((asset) => asset.valueUsd == null).length} assets have no verified price.`
		}]
	};
	const weighted = priced.reduce((sum, asset) => sum + (asset.score.value ?? 0) * (asset.valueUsd ?? 0), 0) / pricedUsd;
	const top = priced.reduce((best, asset) => (asset.valueUsd ?? 0) > (best.valueUsd ?? 0) ? asset : best, priced[0]);
	const topShare = (top.valueUsd ?? 0) / pricedUsd;
	const concentrationPenalty = topShare > .85 ? Math.round((topShare - .85) * 20) : 0;
	const highShare = priced.filter((asset) => (asset.score.value ?? 100) < 50).reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0) / pricedUsd;
	const highPenalty = highShare > .2 ? 8 : 0;
	const criticalAssets = assets.filter((asset) => asset.alerts.critical > 0).length;
	const criticalPenalty = Math.min(15, criticalAssets * 5);
	const value = clamp(weighted - concentrationPenalty - highPenalty - criticalPenalty);
	const pricedConfidence = priced.reduce((sum, asset) => sum + asset.score.confidence, 0) / priced.length;
	const pricedShareOfRows = priced.length / assets.length;
	const confidence = Math.min(.92, pricedConfidence * (.62 + .38 * Math.min(1, pricedShareOfRows / .35)));
	if (pricedShareOfRows < .5) notes.push("Most rows have no verified price. The score describes the priced book only. Unpriced assets are not safe.");
	return {
		status: "scored",
		value,
		classification: value >= 90 ? "Low detected risk" : value >= 75 ? "Moderate-low risk" : value >= 50 ? "Elevated risk" : value >= 25 ? "High risk" : "Critical risk",
		confidence: Math.round(confidence * 100) / 100,
		coverage: Math.round(coverage * 100) / 100,
		notes,
		components: [
			{
				id: "weighted",
				label: "Value-weighted exposure",
				detail: `${priced.length} priced assets, weighted mean ${Math.round(weighted)} before portfolio adjustments.`
			},
			{
				id: "concentration",
				label: "Concentration",
				detail: concentrationPenalty > 0 ? `${top.symbol} is ${Math.round(topShare * 100)}% of priced value (−${concentrationPenalty}).` : `Largest priced holding is ${Math.round(topShare * 100)}% of priced value.`
			},
			{
				id: "high-risk",
				label: "High-risk exposure",
				detail: `${Math.round(highShare * 100)}% of priced value sits in assets scored under 50${highPenalty ? ` (−${highPenalty})` : ""}.`
			},
			{
				id: "critical",
				label: "Critical threats",
				detail: criticalAssets ? `${criticalAssets} asset(s) with a critical finding (−${criticalPenalty}).` : "No critical findings in this scan."
			},
			{
				id: "unpriced",
				label: "Unpriced exposure",
				detail: `${assets.filter((asset) => asset.valueUsd == null).length} assets are UNPRICED and were left out of the weight.`
			}
		]
	};
}
/** One-byte mint decimals (offset 44). Used only to rank balances, not as a security result. */
async function readDecimals(mints) {
	const out = /* @__PURE__ */ new Map();
	for (let i = 0; i < mints.length; i += 100) {
		const batch = mints.slice(i, i + 100);
		try {
			const { result } = await rpc("getMultipleAccounts", [batch, {
				encoding: "base64",
				commitment: "finalized",
				dataSlice: {
					offset: 44,
					length: 1
				}
			}], 18e3);
			result.value.forEach((account, index) => {
				const mint = batch[index];
				if (!mint) return;
				const encoded = account?.data?.[0];
				if (!encoded) {
					out.set(mint, null);
					return;
				}
				const byte = Buffer.from(encoded, "base64")[0];
				out.set(mint, byte == null || byte > 18 ? null : byte);
			});
		} catch {
			for (const mint of batch) if (!out.has(mint)) out.set(mint, null);
		}
	}
	return out;
}
async function readMints(mints) {
	const out = /* @__PURE__ */ new Map();
	for (let i = 0; i < mints.length; i += 100) {
		const batch = mints.slice(i, i + 100);
		try {
			const { result, endpoint } = await rpc("getMultipleAccounts", [batch, {
				encoding: "jsonParsed",
				commitment: "finalized"
			}], 18e3);
			const slot = result.context?.slot ?? null;
			result.value.forEach((account, index) => {
				const mint = batch[index];
				if (!mint) return;
				out.set(mint, parseMint(mint, account, slot, endpoint));
			});
		} catch (err) {
			const message = err instanceof Error ? err.message : "Mint batch failed";
			for (const mint of batch) if (!out.has(mint)) out.set(mint, unread(mint, message));
		}
	}
	return out;
}
function parseMint(mint, account, slot, endpoint) {
	if (!account) return unread(mint, "No mint account at this address.");
	const programId = account.owner;
	const program = programId === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" ? "spl-token" : programId === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" ? "token-2022" : "unknown";
	const info = account.data?.parsed?.type === "mint" ? account.data.parsed.info : void 0;
	if (!info) return {
		...unread(mint, "Account is not a token mint."),
		program,
		programId,
		slot,
		source: host(endpoint)
	};
	const decimals = typeof info.decimals === "number" ? info.decimals : null;
	const supplyRaw = info.supply == null ? null : String(info.supply);
	return {
		ok: true,
		program,
		programId,
		decimals,
		supplyRaw,
		supplyUi: supplyRaw != null && decimals != null ? safeUnits(supplyRaw, decimals) : null,
		mintAuthority: info.mintAuthority === void 0 ? void 0 : info.mintAuthority,
		freezeAuthority: info.freezeAuthority === void 0 ? void 0 : info.freezeAuthority,
		extensions: extensions(info.extensions),
		slot,
		source: `${host(endpoint)} getMultipleAccounts finalized`
	};
}
function extensions(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.map((item) => {
		const name = item.extension ?? "unknown";
		const state = item.state ?? {};
		if (name === "permanentDelegate") return {
			name,
			summary: `Permanent delegate ${String(state.delegate ?? "set")}`,
			concern: "high"
		};
		if (name === "transferFeeConfig") {
			const newer = state.newerTransferFee ?? {};
			const bps = Number(newer.transferFeeBasisPoints ?? 0);
			return {
				name,
				summary: `Transfer fee ${bps} bps`,
				concern: bps >= 500 ? "high" : bps > 0 ? "watch" : "none"
			};
		}
		if (name === "nonTransferable") return {
			name,
			summary: "Non-transferable",
			concern: "high"
		};
		if (name === "defaultAccountState") {
			const frozen = String(state.state ?? "") === "frozen";
			return {
				name,
				summary: `Default account state ${String(state.state ?? "unknown")}`,
				concern: frozen ? "high" : "watch"
			};
		}
		if (name === "transferHook") return {
			name,
			summary: "Transfer hook program is attached",
			concern: "watch"
		};
		if (name === "pausable") return {
			name,
			summary: "Pausable extension present",
			concern: "watch"
		};
		return {
			name,
			summary: `${name} present`,
			concern: "none"
		};
	});
}
function unread(mint, error) {
	return {
		ok: false,
		error,
		program: "unknown",
		programId: null,
		decimals: null,
		supplyRaw: null,
		supplyUi: null,
		mintAuthority: void 0,
		freezeAuthority: void 0,
		extensions: [],
		slot: null,
		source: "Solana RPC"
	};
}
function host(endpoint) {
	try {
		return new URL(endpoint).host;
	} catch {
		return endpoint;
	}
}
function formatUnits(raw, decimals) {
	const base = 10n ** BigInt(decimals);
	const whole = raw / base;
	const frac = raw % base;
	if (frac === 0n) return whole.toString();
	return `${whole}.${frac.toString().padStart(decimals, "0").replace(/0+$/, "")}`;
}
function safeUnits(raw, decimals) {
	try {
		return formatUnits(BigInt(raw), decimals);
	} catch {
		return null;
	}
}
var KNOWN_PROGRAMS = /* @__PURE__ */ new Set([
	"11111111111111111111111111111111",
	"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
	"TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
	"ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
	"ComputeBudget111111111111111111111111111111",
	"MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
	"Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo"
]);
async function readWalletIntel(address, assets) {
	let rows = [];
	try {
		rows = (await getSignatures(address, 12)).rows;
	} catch {
		rows = [];
	}
	const times = rows.map((row) => row.blockTime).filter((value) => typeof value === "number").sort((a, b) => a - b);
	const oldest = times[0] ? (/* @__PURE__ */ new Date(times[0] * 1e3)).toISOString() : null;
	const newest = times.length ? (/* @__PURE__ */ new Date(times[times.length - 1] * 1e3)).toISOString() : null;
	const programs = /* @__PURE__ */ new Set();
	const sample = rows.slice(0, 5);
	await Promise.all(sample.map(async (row) => {
		try {
			const { result } = await rpc("getTransaction", [row.signature, {
				encoding: "jsonParsed",
				maxSupportedTransactionVersion: 0,
				commitment: "finalized"
			}], 12e3);
			for (const ix of result?.transaction?.message?.instructions ?? []) if (ix.programId && !KNOWN_PROGRAMS.has(ix.programId)) programs.add(ix.programId);
		} catch {}
	}));
	const priced = assets.filter((asset) => (asset.valueUsd ?? 0) > 0);
	const total = priced.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
	const top = priced.reduce((best, asset) => (asset.valueUsd ?? 0) > (best?.valueUsd ?? 0) ? asset : best, null);
	const share = top && total > 0 ? Math.round((top.valueUsd ?? 0) / total * 100) : null;
	return {
		sampleSize: rows.length,
		failedInSample: rows.filter((row) => row.err).length,
		oldestSampleAt: oldest,
		newestSampleAt: newest,
		ageEstimate: rows.length === 0 ? "Wallet age UNKNOWN. The signature window was empty or unavailable." : rows.length < 12 ? `Earliest signature in the short page is ${oldest ?? "undated"}. That is not proof of the funding date.` : `At least as old as ${oldest ?? "an undated signature"}. Only the latest 12 signatures were read.`,
		programsObserved: [...programs].slice(0, 8),
		programNote: "Program ids below appeared in the latest sampled transactions. An observation is not proof of ownership, intent, or a malicious program.",
		maliciousExposure: DENYLIST_WALLETS.includes(address) ? "This wallet matches the embedded denylist." : "No denylist match for this wallet. The embedded list is sparse, so a miss is not a clean bill of health.",
		concentration: share != null && top ? `${top.symbol} is about ${share}% of priced value.` : "Concentration UNKNOWN until prices exist.",
		ownershipNote: "Related-wallet clustering was not run. Shared counterparties would still not prove common ownership."
	};
}
var MAX_MINTS = 160;
var PRICE_SAMPLE = 400;
var CROSS_CHECK = 24;
var inflight = /* @__PURE__ */ new Map();
function scanPortfolio(address) {
	const key = asAddress(address);
	if (!key) return Promise.resolve(invalid(address));
	const existing = inflight.get(key);
	if (existing) return existing;
	const pending = cached(`portfolio:v3:${key}`, 35e3, () => run(key));
	inflight.set(key, pending);
	pending.finally(() => {
		if (inflight.get(key) === pending) inflight.delete(key);
	});
	return pending;
}
async function previewPortfolio(address) {
	const key = asAddress(address);
	if (!key) return {
		ok: false,
		error: "That is not a valid Solana address.",
		address,
		solLamports: null,
		slot: null,
		discovered: 0,
		splMints: 0,
		token2022Mints: 0,
		zeroAccounts: 0
	};
	const discovered = await discoverWallet(key);
	const failed = discovered.lamports == null && discovered.failedProgram;
	return {
		ok: !failed,
		error: failed ? "Solana RPC did not return a balance or token accounts." : void 0,
		address: key,
		solLamports: discovered.lamports,
		slot: discovered.slot,
		discovered: discovered.holdings.length + ((discovered.lamports ?? 0) > 0 ? 1 : 0),
		splMints: discovered.holdings.filter((row) => row.program === "spl-token").length,
		token2022Mints: discovered.holdings.filter((row) => row.program === "token-2022").length,
		zeroAccounts: discovered.zeroAccounts
	};
}
async function inspectMint(mint, balance) {
	const key = asAddress(mint);
	if (!key) return {
		ok: false,
		error: "That is not a valid mint address."
	};
	const chain = await readMints([key]);
	const metas = await getTokenMetas([key]);
	const prices = await getPrices([key]);
	const asset = buildAsset({
		mint: key,
		raw: BigInt(balance?.raw && /^\d+$/.test(balance.raw) ? balance.raw : "0"),
		accounts: balance?.accounts ?? 0,
		program: balance?.program ?? "spl-token"
	}, chain.get(key) ?? null, metas.tokens.get(key) ?? null, prices.quotes.get(key) ?? null, metas.error ? "unavailable" : metas.tokens.has(key) ? "ok" : "missing", metaObservedAt());
	if (asset.kind !== "native" && asset.price.usd != null) {
		const dex = await dexPrice(asset.mint);
		const check = classifyPrice({
			jupiterUsd: asset.price.usd,
			jupiterFresh: asset.price.freshness === "live",
			otherUsd: dex.usd,
			liquidityUsd: asset.metadata.liquidityUsd
		});
		asset.priceCheck = {
			level: check.level,
			reason: check.reason,
			sources: dex.usd == null ? ["Jupiter Price API V3"] : ["Jupiter Price API V3", "DexScreener"],
			observedAt: dex.observedAt
		};
	}
	return asset;
}
async function run(address) {
	const startedAt = (/* @__PURE__ */ new Date()).toISOString();
	const startedMs = Date.now();
	const discovered = await discoverWallet(address);
	const sources = [...discovered.sources];
	if (discovered.lamports == null && discovered.failedProgram) return {
		...emptyReport(address, startedAt, timing(startedAt, startedMs, null, null, "down")),
		ok: false,
		error: "Solana RPC did not return a balance or token accounts.",
		sources,
		coverage: coverageOf(0, 0, [], [], sources)
	};
	const picked = await selectHoldings(discovered.holdings);
	const selected = picked.selected;
	const remaining = picked.remaining;
	const skipped = remaining.length;
	const mints = selected.map((row) => row.mint);
	const priceIds = [.../* @__PURE__ */ new Set([WSOL, ...mints])];
	const metaIds = [.../* @__PURE__ */ new Set([WSOL, ...mints])];
	const [chains, metas, prices] = await Promise.all([
		mints.length ? readMints(mints) : Promise.resolve(/* @__PURE__ */ new Map()),
		metaIds.length ? getTokenMetas(metaIds) : Promise.resolve({
			tokens: /* @__PURE__ */ new Map(),
			error: void 0
		}),
		getPrices(priceIds)
	]);
	if (metas.error) sources.push({
		name: "Jupiter Token API V2",
		status: "unavailable",
		detail: metas.error
	});
	else sources.push({
		name: "Jupiter Token API V2",
		status: "ok",
		detail: `${metas.tokens.size} records`
	});
	if (prices.error) sources.push({
		name: "Jupiter Price API V3",
		status: "unavailable",
		detail: prices.error
	});
	else sources.push({
		name: "Jupiter Price API V3",
		status: "ok",
		detail: `${prices.quotes.size} quotes`
	});
	const observedAt = metaObservedAt();
	const assets = [];
	const solPrice = prices.quotes.get("So11111111111111111111111111111111111111112") ?? null;
	if ((discovered.lamports ?? 0) > 0) assets.push(nativeAsset(discovered.lamports ?? 0, solPrice, metas.tokens.get("So11111111111111111111111111111111111111112") ?? null, observedAt));
	for (const row of selected) {
		const status = metas.error ? "unavailable" : metas.tokens.has(row.mint) ? "ok" : "missing";
		assets.push(buildAsset(row, chains.get(row.mint) ?? null, metas.tokens.get(row.mint) ?? null, prices.quotes.get(row.mint) ?? null, status, observedAt));
	}
	assets.sort((a, b) => (b.valueUsd ?? -1) - (a.valueUsd ?? -1));
	await crossCheck(assets, sources);
	const priced = assets.filter((asset) => asset.valueUsd != null && asset.price.change24h != null && asset.price.freshness === "live");
	const pricedUsd = assets.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
	const covered = priced.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
	const changeReliable = pricedUsd > 0 && covered / pricedUsd >= .8;
	let changeUsd = null;
	if (changeReliable) changeUsd = priced.reduce((sum, asset) => {
		const change = asset.price.change24h ?? 0;
		const denom = 1 + change / 100;
		if (!Number.isFinite(denom) || denom === 0) return sum;
		return sum + (asset.valueUsd ?? 0) * (change / 100 / denom);
	}, 0);
	const criticalAlerts = assets.reduce((sum, asset) => sum + asset.alerts.critical, 0);
	const reviewCount = assets.filter((asset) => asset.alerts.critical + asset.alerts.high + asset.alerts.medium > 0 || asset.score.value != null && asset.score.value < 75 || asset.score.value == null).length;
	let wallet = {
		sampleSize: 0,
		failedInSample: 0,
		oldestSampleAt: null,
		newestSampleAt: null,
		ageEstimate: "History was not requested.",
		programsObserved: [],
		programNote: "History UNKNOWN.",
		maliciousExposure: "UNKNOWN",
		concentration: "UNKNOWN",
		ownershipNote: "Not clustered."
	};
	try {
		wallet = await readWalletIntel(address, assets);
		sources.push({
			name: "Wallet history window",
			status: "ok",
			detail: `${wallet.sampleSize} signatures`
		});
	} catch (err) {
		sources.push({
			name: "Wallet history window",
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	const portfolioScore = scorePortfolio(assets);
	const finishedAt = (/* @__PURE__ */ new Date()).toISOString();
	const priceObservedAt = latest(assets.map((asset) => asset.price.freshness === "live" ? asset.price.observedAt : null));
	const metadataObservedAt = metas.tokens.size ? observedAt : null;
	const rpcStatus = rpcHealth(sources);
	return {
		ok: true,
		address,
		checkedAt: finishedAt,
		slot: discovered.slot,
		solLamports: discovered.lamports,
		assets,
		hiddenZeroAccounts: discovered.zeroAccounts,
		analyzedMints: selected.length,
		skippedMints: skipped,
		remaining,
		coverage: coverageOf(discovered.holdings.length + ((discovered.lamports ?? 0) > 0 ? 1 : 0), assets.length, assets, remaining, sources),
		timing: timing(startedAt, startedMs, priceObservedAt, metadataObservedAt, rpcStatus, finishedAt),
		totals: {
			pricedUsd: assets.some((asset) => asset.valueUsd != null) ? roundUsd(pricedUsd) : null,
			change24hUsd: changeUsd == null ? null : roundUsd(changeUsd),
			change24hPct: changeUsd == null || pricedUsd === 0 ? null : Math.round(changeUsd / (pricedUsd - changeUsd) * 1e3) / 10,
			changeReliable,
			assetCount: assets.length,
			criticalAlerts,
			reviewCount
		},
		portfolioScore,
		wallet,
		sources
	};
}
function buildAsset(row, chain, token, price, metadataStatus, observedAt) {
	const recognized = Boolean(RECOGNIZED_MINTS[row.mint]);
	const known = RECOGNIZED_MINTS[row.mint];
	const decimals = chain?.ok ? chain.decimals : null;
	const nft = decimals === 0 && chain?.supplyRaw === "1";
	const icon = safeIcon(token?.icon);
	const name = token?.name || known?.name || (nft ? "Unlisted NFT" : "Unknown token");
	const symbol = token?.symbol || known?.symbol || (nft ? "NFT" : "—");
	const quote = price ?? {
		usd: null,
		change24h: null,
		source: "Jupiter Price API V3",
		observedAt,
		blockId: null,
		freshness: "unpriced"
	};
	const balanceKnown = row.accounts > 0;
	const balanceUi = !balanceKnown || decimals == null ? null : formatUnits(row.raw, decimals);
	const rawUsd = quote.usd != null && decimals != null && balanceKnown ? usdFromRaw(row.raw, decimals, quote.usd) : null;
	const valueUsd = rawUsd == null ? null : roundUsd(rawUsd);
	const meta = {
		status: token ? "ok" : metadataStatus,
		source: token ? "Jupiter Token API V2" : recognized ? "SOLSCAN recognized mints" : "Jupiter Token API V2",
		observedAt,
		name: token?.name ?? known?.name ?? null,
		symbol: token?.symbol ?? known?.symbol ?? null,
		icon,
		holderCount: typeof token?.holderCount === "number" ? token.holderCount : null,
		topHoldersPct: typeof token?.audit?.topHoldersPercentage === "number" ? token.audit.topHoldersPercentage : null,
		liquidityUsd: typeof token?.liquidity === "number" ? token.liquidity : null,
		devAddress: token?.dev ?? null,
		devBalancePct: typeof token?.audit?.devBalancePercentage === "number" ? token.audit.devBalancePercentage : null,
		devMints: typeof token?.audit?.devMints === "number" ? token.audit.devMints : null,
		verified: typeof token?.isVerified === "boolean" ? token.isVerified : null,
		organicScore: null
	};
	const scored = scoreFromRules({
		mint: row.mint,
		kind: nft ? "nft" : "token",
		recognized,
		observedAt,
		onchainOk: Boolean(chain?.ok),
		program: chain?.program ?? row.program,
		mintAuthority: chain?.mintAuthority,
		freezeAuthority: chain?.freezeAuthority,
		extensions: chain?.extensions ?? [],
		holderCount: meta.holderCount,
		topHoldersPct: meta.topHoldersPct,
		devAddress: meta.devAddress,
		devMints: meta.devMints,
		liquidityUsd: meta.liquidityUsd,
		metadataStatus: meta.status === "ok" || recognized ? "ok" : meta.status,
		verifiedByProvider: meta.verified,
		priceChange24h: quote.change24h,
		buyVolume24h: token?.stats24h?.buyVolume ?? null,
		sellVolume24h: token?.stats24h?.sellVolume ?? null,
		organicBuy24h: token?.stats24h?.buyOrganicVolume ?? null,
		organicSell24h: token?.stats24h?.sellOrganicVolume ?? null
	});
	return {
		network: "solana-mainnet",
		mint: row.mint,
		kind: nft ? "nft" : "token",
		program: chain?.program ?? row.program,
		balanceRaw: row.raw.toString(),
		decimals,
		balanceUi,
		accounts: row.accounts,
		name,
		symbol,
		icon,
		recognized,
		chain,
		metadata: meta,
		price: quote,
		valueUsd: Number.isFinite(valueUsd ?? NaN) ? valueUsd : null,
		market: marketTape(token, observedAt),
		score: scored.score,
		findings: scored.findings,
		alerts: countAlerts(scored.findings)
	};
}
function nativeAsset(lamports, price, token, observedAt) {
	const balanceUi = formatUnits(BigInt(lamports), 9);
	const quote = price ?? {
		usd: null,
		change24h: null,
		source: "Jupiter Price API V3",
		observedAt,
		blockId: null,
		freshness: "unpriced"
	};
	const rawUsd = quote.usd != null ? usdFromRaw(BigInt(Math.max(0, Math.trunc(lamports))), 9, quote.usd) : null;
	const valueUsd = rawUsd == null ? null : roundUsd(rawUsd);
	const icon = safeIcon(token?.icon);
	const scored = scoreFromRules({
		mint: "SOL",
		kind: "native",
		recognized: true,
		observedAt,
		onchainOk: true,
		program: "native",
		mintAuthority: null,
		freezeAuthority: null,
		extensions: [],
		holderCount: null,
		topHoldersPct: null,
		devAddress: null,
		devMints: null,
		liquidityUsd: null,
		metadataStatus: "ok",
		verifiedByProvider: true,
		priceChange24h: quote.change24h,
		buyVolume24h: token?.stats24h?.buyVolume ?? null,
		sellVolume24h: token?.stats24h?.sellVolume ?? null,
		organicBuy24h: token?.stats24h?.buyOrganicVolume ?? null,
		organicSell24h: token?.stats24h?.sellOrganicVolume ?? null
	});
	return {
		network: "solana-mainnet",
		mint: "SOL",
		kind: "native",
		program: "native",
		balanceRaw: String(lamports),
		decimals: 9,
		balanceUi,
		accounts: 1,
		name: "Solana",
		symbol: "SOL",
		icon,
		recognized: true,
		chain: null,
		metadata: {
			status: "ok",
			source: "Native asset",
			observedAt,
			name: "Solana",
			symbol: "SOL",
			icon,
			holderCount: null,
			topHoldersPct: null,
			liquidityUsd: null,
			devAddress: null,
			devBalancePct: null,
			devMints: null,
			verified: true,
			organicScore: null
		},
		price: quote,
		valueUsd,
		market: marketTape(token, observedAt),
		score: scored.score,
		findings: scored.findings,
		alerts: countAlerts(scored.findings)
	};
}
function countAlerts(findings) {
	const alerts = {
		critical: 0,
		high: 0,
		medium: 0,
		low: 0,
		info: 0
	};
	for (const row of findings) if (row.severity === "CRITICAL") alerts.critical += 1;
	else if (row.severity === "HIGH") alerts.high += 1;
	else if (row.severity === "MEDIUM") alerts.medium += 1;
	else if (row.severity === "LOW") alerts.low += 1;
	else alerts.info += 1;
	return alerts;
}
function safeIcon(value) {
	if (typeof value !== "string" || !value.startsWith("https://")) return null;
	try {
		const url = new URL(value);
		if (url.username || url.password) return null;
		return url.toString();
	} catch {
		return null;
	}
}
function roundUsd(value) {
	if (!Number.isFinite(value)) return null;
	if (Math.abs(value) >= 100) return Math.round(value * 100) / 100;
	return Math.round(value * 1e4) / 1e4;
}
function invalid(address) {
	const startedAt = (/* @__PURE__ */ new Date()).toISOString();
	return {
		...emptyReport(address, startedAt, timing(startedAt, Date.now(), null, null, "down")),
		ok: false,
		error: "That is not a valid Solana address."
	};
}
function emptyReport(address, checkedAt, scanTiming) {
	return {
		ok: false,
		address,
		checkedAt,
		slot: null,
		solLamports: null,
		assets: [],
		hiddenZeroAccounts: 0,
		analyzedMints: 0,
		skippedMints: 0,
		remaining: [],
		coverage: coverageOf(0, 0, [], [], []),
		timing: scanTiming,
		totals: {
			pricedUsd: null,
			change24hUsd: null,
			change24hPct: null,
			changeReliable: false,
			assetCount: 0,
			criticalAlerts: 0,
			reviewCount: 0
		},
		portfolioScore: scorePortfolio([]),
		wallet: {
			sampleSize: 0,
			failedInSample: 0,
			oldestSampleAt: null,
			newestSampleAt: null,
			ageEstimate: "UNKNOWN",
			programsObserved: [],
			programNote: "UNKNOWN",
			maliciousExposure: "UNKNOWN",
			concentration: "UNKNOWN",
			ownershipNote: "UNKNOWN"
		},
		sources: []
	};
}
async function selectHoldings(holdings) {
	const ordered = [...holdings].sort((a, b) => a.mint < b.mint ? -1 : a.mint > b.mint ? 1 : 0);
	const probe = ordered.slice(0, PRICE_SAMPLE);
	const beyond = ordered.slice(PRICE_SAMPLE);
	const [decimals, priced] = await Promise.all([readDecimals(probe.map((row) => row.mint)), getPrices(probe.map((row) => row.mint))]);
	const ranked = rankHoldings(probe.map((row) => ({
		row,
		mint: row.mint,
		raw: row.raw,
		decimals: decimals.get(row.mint) ?? null,
		priceUsd: priced.quotes.get(row.mint)?.usd ?? null,
		recognized: Boolean(RECOGNIZED_MINTS[row.mint])
	})), MAX_MINTS);
	return {
		selected: ranked.selected.map((item) => item.row),
		remaining: [...ranked.remaining.map((item) => ({
			mint: item.mint,
			reason: "analysis-cap"
		})), ...beyond.map((item) => ({
			mint: item.mint,
			reason: "price-sample-cap"
		}))],
		priceError: priced.error
	};
}
function coverageOf(discovered, analyzed, assets, remaining, sources) {
	return {
		discovered,
		analyzed,
		remaining: remaining.length,
		unsupported: assets.filter((asset) => asset.kind !== "native" && (asset.program === "unknown" || asset.chain?.ok === false)).length,
		unpriced: assets.filter((asset) => asset.valueUsd == null).length,
		failed: sources.filter((source) => source.status === "unavailable").map((source) => ({
			name: source.name,
			detail: source.detail ?? "failed"
		}))
	};
}
function rpcHealth(sources) {
	const chain = sources.filter((source) => source.name === "SOL balance" || source.name.endsWith("accounts"));
	if (!chain.length || chain.every((source) => source.status === "unavailable")) return "down";
	if (chain.some((source) => source.status === "unavailable")) return "degraded";
	return "ok";
}
function timing(startedAt, startedMs, priceObservedAt, metadataObservedAt, rpcStatus, finishedAt = (/* @__PURE__ */ new Date()).toISOString()) {
	return {
		startedAt,
		finishedAt,
		durationMs: Math.max(0, Date.now() - startedMs),
		priceObservedAt,
		metadataObservedAt,
		rpcStatus
	};
}
function latest(values) {
	let best = null;
	for (const value of values) if (value && (!best || value > best)) best = value;
	return best;
}
async function crossCheck(assets, sources) {
	const targets = assets.filter((asset) => asset.kind !== "nft" && asset.price.usd != null).slice(0, CROSS_CHECK);
	if (!targets.length) return;
	const rows = await mapLimit(targets, 4, async (asset) => {
		const mint = asset.mint === "SOL" ? WSOL : asset.mint;
		const dex = await dexPrice(mint);
		if (dex.usd != null) return {
			asset,
			usd: dex.usd,
			name: "DexScreener",
			error: dex.error,
			observedAt: dex.observedAt
		};
		const gecko = await geckoPrice(mint);
		return {
			asset,
			usd: gecko.usd,
			name: "GeckoTerminal",
			error: gecko.error ?? dex.error,
			observedAt: gecko.observedAt
		};
	});
	const dexFails = rows.filter((row) => row.name === "DexScreener" && row.usd == null).length;
	const geckoHits = rows.filter((row) => row.name === "GeckoTerminal" && row.usd != null).length;
	sources.push({
		name: "DexScreener",
		status: rows.length > 0 && dexFails === rows.length && geckoHits === 0 ? "unavailable" : "ok",
		detail: `${rows.filter((row) => row.usd != null).length} of ${rows.length} largest positions. ${assets.filter((asset) => asset.kind !== "nft" && asset.price.usd != null).length - targets.length} priced assets were not cross-checked.`
	});
	if (rows.some((row) => row.name === "GeckoTerminal")) sources.push({
		name: "GeckoTerminal",
		status: geckoHits > 0 ? "ok" : "unavailable",
		detail: "Used only when DexScreener had no price."
	});
	for (const row of rows) {
		const check = classifyPrice({
			jupiterUsd: row.asset.price.usd,
			jupiterFresh: row.asset.price.freshness === "live",
			otherUsd: row.usd,
			otherName: row.name,
			liquidityUsd: row.asset.metadata.liquidityUsd
		});
		row.asset.priceCheck = {
			level: check.level,
			reason: check.reason,
			sources: row.usd == null ? ["Jupiter Price API V3"] : ["Jupiter Price API V3", row.name],
			observedAt: row.observedAt
		};
	}
}
async function mapLimit(items, limit, fn) {
	const out = new Array(items.length);
	let cursor = 0;
	async function worker() {
		while (cursor < items.length) {
			const index = cursor;
			cursor += 1;
			const item = items[index];
			if (item !== void 0) out[index] = await fn(item);
		}
	}
	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
	return out;
}
export { inspectMint, previewPortfolio, scanPortfolio };
