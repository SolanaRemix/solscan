import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { a as fetchMintIntel, i as fetchMintCore, o as fetchMintMarket, p as resolveInput, r as fetchMintActivity, t as fetchCreator } from "./api-BzxNyMsW.mjs";
import { n as DENYLIST_WALLETS, o as SCORE_DISCLAIMER, t as DENYLIST_MINTS } from "./known-CG8QtSLK.mjs";
import { d as usd, n as ago, p as when, s as short } from "./shell-2YTwhOF3.mjs";
import { t as Gauge } from "./gauge-D12kQUR6.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/token-report-D5a9cvFu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LABELS = {
	contract: "Contract risk",
	authority: "Authority risk",
	liquidity: "Liquidity risk",
	holders: "Holder concentration risk",
	developer: "Developer risk",
	walletHistory: "Wallet history risk",
	trading: "Trading manipulation risk",
	metadata: "Metadata risk",
	threat: "Threat intelligence risk"
};
var WEIGHTS = {
	authority: .2,
	contract: .12,
	holders: .18,
	liquidity: .16,
	metadata: .08,
	developer: .1,
	walletHistory: .06,
	trading: .05,
	threat: .05
};
function clamp(n, min, max) {
	return Math.min(max, Math.max(min, n));
}
function classification(value) {
	if (value >= 90) return "Low detected risk";
	if (value >= 75) return "Moderate-low risk";
	if (value >= 50) return "Elevated risk";
	if (value >= 25) return "High risk";
	return "Critical risk";
}
function scoreToken(input) {
	const checkedAt = input.core?.checkedAt ?? input.intel?.checkedAt ?? input.market?.checkedAt ?? (/* @__PURE__ */ new Date()).toISOString();
	const indicators = [];
	const known = /* @__PURE__ */ new Set();
	const add = (partial) => {
		indicators.push({
			...partial,
			checkedAt: partial.checkedAt ?? checkedAt
		});
		if (partial.severity !== "unknown") known.add(partial.category);
	};
	const core = input.core;
	if (!core?.ok) return {
		status: "insufficient",
		value: null,
		classification: "Insufficient evidence",
		confidence: 0,
		disclaimer: SCORE_DISCLAIMER,
		categories: Object.keys(LABELS).map((id) => ({
			id,
			label: LABELS[id],
			status: "unknown",
			score: null
		})),
		indicators: [{
			id: "core-missing",
			category: "contract",
			title: "Mint account was not read",
			detection: "No on-chain mint account was available.",
			evidence: core?.error ?? "The token core request did not succeed.",
			severity: "unknown",
			confidence: 0,
			source: "Solana RPC",
			checkedAt,
			action: "Retry the scan. Do not treat this mint as safe.",
			impact: 0
		}]
	};
	const recognized = core.recognized;
	const authDamp = recognized ? 0 : 1;
	if (core.program === "spl-token") add({
		id: "program-spl",
		category: "contract",
		title: "Standard Token program",
		detection: "Mint is owned by the SPL Token program.",
		evidence: core.programId ?? "Tokenkeg…",
		severity: "info",
		confidence: .95,
		source: "Solana RPC getAccountInfo",
		action: "No extension-related action from the program id alone.",
		impact: 0
	});
	else if (core.program === "token-2022") add({
		id: "program-2022",
		category: "contract",
		title: "Token-2022 program",
		detection: "Mint uses Token Extensions. Extensions can restrict transfers.",
		evidence: core.programId ?? "Tokenz…",
		severity: "low",
		confidence: .95,
		source: "Solana RPC getAccountInfo",
		action: "Read each extension below before interacting.",
		impact: -4
	});
	else add({
		id: "program-unknown",
		category: "contract",
		title: "Unexpected program owner",
		detection: "Account owner is not a known token program.",
		evidence: core.programId ?? "unknown",
		severity: "high",
		confidence: .8,
		source: "Solana RPC getAccountInfo",
		action: "Do not treat this address as a standard SPL mint.",
		impact: -20
	});
	for (const ext of core.extensions) {
		const severity = ext.concern === "high" ? "high" : ext.concern === "watch" ? "moderate" : "info";
		const impact = ext.concern === "high" ? -22 : ext.concern === "watch" ? -10 : 0;
		add({
			id: `ext-${ext.name}`,
			category: "contract",
			title: `Extension: ${ext.name}`,
			detection: ext.summary,
			evidence: ext.summary,
			severity,
			confidence: .9,
			source: "Solana RPC parsed mint extensions",
			action: ext.concern === "none" ? "Noted. No extra restriction was classified." : "Review whether this extension can freeze, tax, or seize transfers.",
			impact
		});
	}
	if (core.mintAuthority === void 0) add({
		id: "mint-auth-unknown",
		category: "authority",
		title: "Mint authority unknown",
		detection: "The RPC payload did not include mint authority.",
		evidence: "Field missing.",
		severity: "unknown",
		confidence: 0,
		source: "Solana RPC",
		action: "Do not assume minting is disabled.",
		impact: 0
	});
	else if (core.mintAuthority) add({
		id: "mint-auth-active",
		category: "authority",
		title: recognized ? "Issuer mint authority present" : "Mint authority is active",
		detection: recognized ? `${recognized.issuer} can still change supply. That is expected for this recognized asset and is still a real power.` : "An authority can mint additional supply.",
		evidence: core.mintAuthority,
		severity: recognized ? "info" : "high",
		confidence: .95,
		source: "Solana RPC parsed mint",
		action: recognized ? "Confirm you intend to hold an issuer-controlled asset." : "Treat active mint authority as a supply-inflation risk.",
		impact: -18 * authDamp
	});
	else add({
		id: "mint-auth-revoked",
		category: "authority",
		title: "Mint authority revoked",
		detection: "No mint authority is set. Further minting from this field is not possible.",
		evidence: "mintAuthority = null",
		severity: "info",
		confidence: .95,
		source: "Solana RPC parsed mint",
		action: "This does not rule out other risks.",
		impact: 0
	});
	if (core.freezeAuthority === void 0) add({
		id: "freeze-unknown",
		category: "authority",
		title: "Freeze authority unknown",
		detection: "Freeze authority was not in the payload.",
		evidence: "Field missing.",
		severity: "unknown",
		confidence: 0,
		source: "Solana RPC",
		action: "Do not assume accounts cannot be frozen.",
		impact: 0
	});
	else if (core.freezeAuthority) add({
		id: "freeze-active",
		category: "authority",
		title: recognized ? "Issuer freeze authority present" : "Freeze authority is active",
		detection: recognized ? `${recognized.issuer} can freeze token accounts. Expected for this asset, still a real control.` : "An authority can freeze holder accounts.",
		evidence: core.freezeAuthority,
		severity: recognized ? "info" : "critical",
		confidence: .95,
		source: "Solana RPC parsed mint",
		action: recognized ? "Understand the issuer's freeze policy." : "A freeze authority on an unrecognized token is a high-risk control.",
		impact: recognized ? 0 : -24
	});
	else add({
		id: "freeze-revoked",
		category: "authority",
		title: "Freeze authority revoked",
		detection: "No freeze authority is set.",
		evidence: "freezeAuthority = null",
		severity: "info",
		confidence: .95,
		source: "Solana RPC parsed mint",
		action: "Holders still face other risks.",
		impact: 0
	});
	if (input.intel?.ok && core.mintAuthority !== void 0 && input.intel.mintAuthority !== void 0 && (core.mintAuthority ?? null) !== (input.intel.mintAuthority ?? null)) add({
		id: "auth-mismatch",
		category: "authority",
		title: "Authority sources disagree",
		detection: "RPC mint authority and the RugCheck report do not match.",
		evidence: `RPC ${core.mintAuthority ?? "null"} vs RugCheck ${input.intel.mintAuthority ?? "null"}`,
		severity: "high",
		confidence: .6,
		source: "Solana RPC + RugCheck",
		action: "Trust the direct RPC read first and re-scan before acting.",
		impact: -8
	});
	const meta = core.metadata;
	if (meta.status === "ok") {
		known.add("metadata");
		if (meta.mutable === true) add({
			id: "meta-mutable",
			category: "metadata",
			title: "Metadata is mutable",
			detection: "Update authority can change name, symbol, or URI.",
			evidence: `update authority ${meta.updateAuthority ?? "present"}`,
			severity: "moderate",
			confidence: .9,
			source: meta.source ?? "Metaplex metadata",
			action: "Re-check name and image before trusting branding.",
			impact: -6
		});
		else if (meta.mutable === false) add({
			id: "meta-immutable",
			category: "metadata",
			title: "Metadata marked immutable",
			detection: "On-chain mutable flag is false.",
			evidence: "isMutable = false",
			severity: "info",
			confidence: .85,
			source: meta.source ?? "Metaplex metadata",
			action: "Immutability does not prove the artwork was honest at mint time.",
			impact: 0
		});
		else add({
			id: "meta-mut-unknown",
			category: "metadata",
			title: "Mutability unknown",
			detection: "Name was read but the mutable flag was not.",
			evidence: meta.error ?? "Flag absent.",
			severity: "unknown",
			confidence: .4,
			source: meta.source ?? "Metadata",
			action: "Do not assume branding is frozen.",
			impact: 0
		});
	} else if (meta.status === "missing") {
		known.add("metadata");
		add({
			id: "meta-missing",
			category: "metadata",
			title: "No Metaplex metadata account",
			detection: "The metadata PDA does not exist. Name and image are UNKNOWN.",
			evidence: "Account not found.",
			severity: "moderate",
			confidence: .8,
			source: "Solana RPC metadata PDA",
			action: "Do not trust an off-chain name that we could not bind to this mint.",
			impact: recognized ? 0 : -6
		});
	} else add({
		id: "meta-unavailable",
		category: "metadata",
		title: "Metadata unavailable",
		detection: "Metadata could not be parsed or fetched.",
		evidence: meta.error ?? meta.status,
		severity: "unknown",
		confidence: 0,
		source: "Solana RPC",
		action: "Missing metadata is not the same as safe metadata.",
		impact: 0
	});
	if (!input.intel || !input.intel.ok) add({
		id: "holders-unknown",
		category: "holders",
		title: "Holder distribution unknown",
		detection: "Largest-holder data was not retrieved.",
		evidence: input.intel?.error ?? "Holder provider did not return a report.",
		severity: "unknown",
		confidence: 0,
		source: "RugCheck / RPC",
		action: "Do not assume supply is widely held.",
		impact: 0
	});
	else {
		const top1 = input.intel.top1Pct;
		const top10 = input.intel.top10Pct;
		if (top1 == null) add({
			id: "holders-empty",
			category: "holders",
			title: "Holder percentages unavailable",
			detection: "The report returned without usable percentages.",
			evidence: `totalHolders=${input.intel.totalHolders ?? "unknown"}`,
			severity: "unknown",
			confidence: .3,
			source: input.intel.source,
			action: "Concentration is UNKNOWN.",
			impact: 0
		});
		else {
			let impact = 0;
			let severity = "info";
			if (!recognized) {
				if (top1 >= 60) {
					impact = -28;
					severity = "critical";
				} else if (top1 >= 40) {
					impact = -18;
					severity = "high";
				} else if (top1 >= 25) {
					impact = -10;
					severity = "moderate";
				}
				if (top10 != null && top10 >= 90) impact -= 8;
				else if (top10 != null && top10 >= 75) impact -= 4;
			}
			add({
				id: "holders-top",
				category: "holders",
				title: recognized ? "Holder concentration (recognized asset)" : "Largest holder share",
				detection: recognized ? "Large balances are common for this asset. Shown as evidence, not penalized as a rug signal." : "Share of the largest non-LP holder we could identify.",
				evidence: `Top holder ${top1.toFixed(2)}%${top10 != null ? `. Top 10 ${top10.toFixed(2)}%.` : ""} Total holders ${input.intel.totalHolders ?? "unknown"}.`,
				severity: recognized ? "info" : severity,
				confidence: .7,
				source: input.intel.source,
				action: recognized ? "Still review who can move the largest balances." : "High concentration means few wallets can move the market.",
				impact
			});
		}
		if (input.intel.creator) {
			const pct = input.intel.creatorPct;
			let impact = 0;
			let severity = "info";
			if (!recognized && pct != null) {
				if (pct >= 15) {
					impact = -12;
					severity = "high";
				} else if (pct >= 5) {
					impact = -6;
					severity = "moderate";
				}
			}
			add({
				id: "creator-balance",
				category: "developer",
				title: "Creator wallet identified",
				detection: "Launch creator reported by the holder index.",
				evidence: `${input.intel.creator}${pct != null ? ` holds about ${pct.toFixed(2)}% of supply.` : " Supply share UNKNOWN."}`,
				severity: pct == null ? "unknown" : severity,
				confidence: pct == null ? .4 : .6,
				source: input.intel.source,
				action: "Review the creator wallet before trusting a new launch.",
				impact
			});
		} else add({
			id: "creator-unknown",
			category: "developer",
			title: "Creator wallet unknown",
			detection: "No creator address was returned.",
			evidence: "creator = null",
			severity: "unknown",
			confidence: 0,
			source: input.intel.source,
			action: "Origin tracing is incomplete.",
			impact: 0
		});
		if (typeof input.intel.graphInsiders === "number" && input.intel.graphInsiders > 0) add({
			id: "insiders",
			category: "developer",
			title: "Insider network flag",
			detection: "External report counted insider-graph links.",
			evidence: `${input.intel.graphInsiders} insider signal(s). This is a provider heuristic, not a court-grade cluster proof.`,
			severity: "high",
			confidence: .55,
			source: input.intel.source,
			action: "Treat connected early wallets as a review item.",
			impact: recognized ? 0 : -14
		});
		if (input.intel.rugged === true) add({
			id: "rugged-flag",
			category: "threat",
			title: "External rugged flag",
			detection: "RugCheck marked this mint rugged.",
			evidence: "rugged = true. SOLSCAN did not independently replay the entire pool history.",
			severity: "critical",
			confidence: .65,
			source: input.intel.source,
			action: "Avoid adding exposure until you verify the pool yourself.",
			impact: recognized ? -10 : -40
		});
		else if (input.intel.rugged === false) add({
			id: "rugged-clear",
			category: "threat",
			title: "No rugged flag from RugCheck",
			detection: "The external report's rugged boolean is false.",
			evidence: "rugged = false. This is not a proof of safety.",
			severity: "info",
			confidence: .5,
			source: input.intel.source,
			action: "Keep reading the other categories.",
			impact: 0
		});
		if (input.intel.lpLockedPct != null) {
			const locked = input.intel.lpLockedPct;
			let impact = 0;
			let severity = "info";
			if (!recognized) {
				if (locked < 20) {
					impact = -8;
					severity = "moderate";
				} else if (locked < 80) {
					impact = -3;
					severity = "low";
				}
			}
			add({
				id: "lp-lock",
				category: "liquidity",
				title: "Reported LP lock percent",
				detection: "Lock figure comes from RugCheck, not a SOLSCAN custody check.",
				evidence: `${locked.toFixed(1)}% reported locked across indexed markets (${input.intel.marketCount ?? "?"} markets).`,
				severity,
				confidence: .5,
				source: input.intel.source,
				action: "Unlocked liquidity can be pulled. Confirm the pool you actually trade.",
				impact
			});
		}
	}
	if (!input.market || !input.market.ok) {
		add({
			id: "market-unknown",
			category: "liquidity",
			title: "Market data unavailable",
			detection: "DexScreener did not return a usable response.",
			evidence: input.market?.error ?? "Request failed.",
			severity: "unknown",
			confidence: 0,
			source: "DexScreener",
			action: "Liquidity depth is UNKNOWN, not safe.",
			impact: 0
		});
		add({
			id: "trading-unknown",
			category: "trading",
			title: "Trading pattern unknown",
			detection: "Buy/sell counts require a market feed.",
			evidence: "No pair counters.",
			severity: "unknown",
			confidence: 0,
			source: "DexScreener",
			action: "Do not infer healthy trading from silence.",
			impact: 0
		});
	} else if (!input.market.best) {
		add({
			id: "no-pool",
			category: "liquidity",
			title: "No indexed liquidity pool",
			detection: "DexScreener returned no Solana pair for this mint.",
			evidence: "pairs = 0. A private pool could still exist.",
			severity: recognized ? "info" : "high",
			confidence: .6,
			source: "DexScreener",
			action: "Absence of an indexed pool is a liquidity risk for unrecognized tokens.",
			impact: recognized ? 0 : -16
		});
		add({
			id: "trading-no-pool",
			category: "trading",
			title: "No indexed trades",
			detection: "Without a pair, wash-trade checks were not run.",
			evidence: "UNKNOWN",
			severity: "unknown",
			confidence: 0,
			source: "DexScreener",
			action: "Trading manipulation status is unknown.",
			impact: 0
		});
	} else {
		const best = input.market.best;
		const liq = best.liquidityUsd;
		let impact = 0;
		let severity = "info";
		const ageHours = best.pairCreatedAt != null ? (Date.now() - best.pairCreatedAt) / 36e5 : null;
		if (!recognized && liq != null) {
			if (liq < 1e3) {
				impact = -16;
				severity = "high";
			} else if (liq < 1e4) {
				impact = -8;
				severity = "moderate";
			}
		}
		add({
			id: "liq-best",
			category: "liquidity",
			title: "Best indexed pool",
			detection: "Deepest DexScreener pair we received.",
			evidence: `${best.dex} / ${best.quoteSymbol}. Liquidity ${liq == null ? "UNKNOWN" : `$${Math.round(liq).toLocaleString()}`}. Price ${best.priceUsd == null ? "UNKNOWN" : `$${best.priceUsd}`}.`,
			severity: liq == null ? "unknown" : severity,
			confidence: liq == null ? .4 : .75,
			source: "DexScreener",
			action: "Thin liquidity means exits can move the price violently.",
			impact
		});
		if (ageHours != null && ageHours < 24) add({
			id: "pair-new",
			category: "liquidity",
			title: "Pool created within 24 hours",
			detection: "The best pair's creation timestamp is recent.",
			evidence: `${ageHours.toFixed(1)} hours old.`,
			severity: "low",
			confidence: .7,
			source: "DexScreener pairCreatedAt",
			action: "New pools have less history. Age alone is not proof of a scam.",
			impact: recognized ? 0 : -4
		});
		const vol = best.volumeH24;
		if (vol != null && liq != null && liq > 0 && vol / liq > 20 && !recognized) add({
			id: "vol-liq",
			category: "trading",
			title: "Volume is far above liquidity",
			detection: "24h volume divided by pool liquidity exceeds 20.",
			evidence: `Volume $${Math.round(vol).toLocaleString()} vs liquidity $${Math.round(liq).toLocaleString()}. This can be real demand or wash activity. It is a heuristic.`,
			severity: "moderate",
			confidence: .4,
			source: "DexScreener",
			action: "Do not treat volume as organic without wallet-level proof.",
			impact: -8
		});
		else if (best.buysH24 != null && best.sellsH24 != null) add({
			id: "buys-sells",
			category: "trading",
			title: "Indexed buy and sell counts",
			detection: "Pair transaction counters for 24h. Individual wallets were not clustered.",
			evidence: `${best.buysH24} buys / ${best.sellsH24} sells on the best pair. Wash-trade proof is UNKNOWN.`,
			severity: "info",
			confidence: .45,
			source: "DexScreener",
			action: "Counts are not a manipulation verdict.",
			impact: 0
		});
		else add({
			id: "trading-partial",
			category: "trading",
			title: "Trade counters missing",
			detection: "Price or liquidity arrived without buy/sell counts.",
			evidence: "UNKNOWN",
			severity: "unknown",
			confidence: .2,
			source: "DexScreener",
			action: "Manipulation status is unknown.",
			impact: 0
		});
	}
	if (!input.activity || !input.activity.ok) add({
		id: "activity-unknown",
		category: "walletHistory",
		title: "Mint transaction window unavailable",
		detection: "Recent signatures could not be listed.",
		evidence: input.activity?.error ?? "RPC failed.",
		severity: "unknown",
		confidence: 0,
		source: "Solana RPC getSignaturesForAddress",
		action: "History is UNKNOWN. This is not a clean bill of health.",
		impact: 0
	});
	else add({
		id: "activity-window",
		category: "walletHistory",
		title: "Bounded signature window",
		detection: input.activity.note,
		evidence: `${input.activity.returned} signatures returned (limit ${input.activity.limit}). Failed signatures in window: ${input.activity.signatures.filter((s) => s.err).length}.`,
		severity: "info",
		confidence: .5,
		source: input.activity.source,
		action: "Do not describe this window as the full launch history.",
		impact: 0
	});
	if (!input.creator || !input.creator.ok) add({
		id: "creator-profile-unknown",
		category: "walletHistory",
		title: "Creator history not loaded",
		detection: "A separate creator-wallet read did not complete.",
		evidence: input.creator?.error ?? "No creator profile.",
		severity: "unknown",
		confidence: 0,
		source: "Solana RPC",
		action: "Creator funding path is UNKNOWN.",
		impact: 0
	});
	else add({
		id: "creator-profile",
		category: "walletHistory",
		title: "Creator wallet snapshot",
		detection: input.creator.note,
		evidence: `${input.creator.address} SOL balance ${input.creator.sol ?? "UNKNOWN"}. Signatures in window: ${input.creator.signatures.length}.`,
		severity: "info",
		confidence: .45,
		source: "Solana RPC",
		action: "This is not a full cluster map or a list of prior launches.",
		impact: 0
	});
	if (DENYLIST_MINTS.includes(core.mint)) add({
		id: "deny-mint",
		category: "threat",
		title: "Mint is on the embedded denylist",
		detection: "Exact mint match in SOLSCAN's sourced denylist.",
		evidence: core.mint,
		severity: "critical",
		confidence: .9,
		source: "SOLSCAN embedded list",
		action: "Do not interact.",
		impact: -50
	});
	else add({
		id: "deny-clear",
		category: "threat",
		title: "Embedded denylist",
		detection: "No exact match in the local denylist. The list is intentionally small and incomplete.",
		evidence: `${DENYLIST_MINTS.length} mint entries, ${DENYLIST_WALLETS.length} wallet entries.`,
		severity: "info",
		confidence: .3,
		source: "SOLSCAN embedded list",
		action: "Absence from this list is not safety.",
		impact: 0
	});
	if (!recognized && core.mintAuthority && (input.intel?.top1Pct ?? 0) >= 40 && input.market?.best?.pairCreatedAt && Date.now() - input.market.best.pairCreatedAt < 1728e5) add({
		id: "fresh-concentrated",
		category: "threat",
		title: "Fresh pool, active mint, concentrated supply",
		detection: "Three independent observations landed together.",
		evidence: "Mint authority set, top holder ≥ 40%, pool younger than 48 hours.",
		severity: "critical",
		confidence: .7,
		source: "SOLSCAN combined evidence",
		action: "This pattern is common in launches that inflate supply into a thin pool.",
		impact: -12
	});
	const categories = Object.keys(LABELS).map((id) => {
		const mine = indicators.filter((i) => i.category === id);
		if (!(known.has(id) && mine.some((i) => i.severity !== "unknown"))) return {
			id,
			label: LABELS[id],
			status: "unknown",
			score: null
		};
		const impact = mine.reduce((sum, i) => sum + i.impact, 0);
		return {
			id,
			label: LABELS[id],
			status: "scored",
			score: clamp(100 + impact, 0, 100)
		};
	});
	const weightTotal = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
	const weightKnown = Object.keys(WEIGHTS).reduce((sum, id) => {
		return sum + (categories.find((c) => c.id === id)?.status === "scored" ? WEIGHTS[id] : 0);
	}, 0);
	const confidence = weightTotal === 0 ? 0 : weightKnown / weightTotal;
	const impactSum = indicators.reduce((sum, i) => sum + i.impact, 0);
	const value = clamp(Math.round(100 + impactSum), 0, 100);
	const holdersKnown = categories.find((c) => c.id === "holders")?.status === "scored";
	const partial = confidence < .62 || !holdersKnown;
	return {
		status: partial ? "partial" : "scored",
		value,
		classification: partial ? `Partial · ${classification(value)}` : classification(value),
		confidence: Math.round(confidence * 100) / 100,
		disclaimer: SCORE_DISCLAIMER,
		categories,
		indicators
	};
}
function nftVerdict(input, score) {
	const core = input.core;
	const supply = core?.supplyRaw != null ? BigInt(core.supplyRaw) : null;
	if (!(core?.ok === true && core.decimals === 0 && supply === 1n)) return {
		applies: false,
		band: "review",
		title: "REVIEW / NOT CLASSIFIED AS A 1-OF-1 NFT",
		explanation: "SOLSCAN only applies the NFT keep-or-review bands when decimals are 0 and supply is exactly 1. This mint does not match that shape, or the supply could not be read. Use the token report. No price target is implied."
	};
	const reasons = [];
	if (core?.mintAuthority) reasons.push("mint authority is still set");
	if (core?.freezeAuthority) reasons.push("freeze authority is still set");
	if (input.intel?.rugged) reasons.push("an external rugged flag is present");
	if (score.value != null && score.value < 45) reasons.push("the security score is in a high-risk band");
	if (reasons.length) return {
		applies: true,
		band: "high",
		title: "HIGH RISK / CONSIDER AVOIDING",
		explanation: `Critical controls or flags: ${reasons.join("; ")}. This is not a price forecast and nothing will be sold automatically.`
	};
	const soft = [];
	if (score.status !== "scored") soft.push("the score is only partial");
	if (core?.metadata.status !== "ok") soft.push("metadata is incomplete");
	if (core?.metadata.mutable !== false) soft.push("metadata is mutable or mutability is unknown");
	if (core?.metadata.collection === void 0) soft.push("verified collection status was not proven");
	if (input.market?.best?.priceUsd == null) soft.push("a trade price was not indexed");
	if (soft.length) return {
		applies: true,
		band: "review",
		title: "REVIEW / INSUFFICIENT OR ELEVATED RISK",
		explanation: `Hold is not justified because ${soft.join("; ")}. Missing data is unknown, not safe. No future value is promised.`
	};
	return {
		applies: true,
		band: "hold",
		title: "HOLD / NO CRITICAL RISK DETECTED",
		explanation: "Supply is 1, decimals are 0, mint and freeze authorities are unset, and metadata was readable and immutable. That is not a promise of authenticity, rarity, or future price."
	};
}
var idle = {
	state: "idle",
	data: null
};
function TokenExperience({ query, mode }) {
	const remember = useSession((s) => s.remember);
	const [resolved, setResolved] = (0, import_react.useState)(idle);
	const [core, setCore] = (0, import_react.useState)(idle);
	const [intel, setIntel] = (0, import_react.useState)(idle);
	const [market, setMarket] = (0, import_react.useState)(idle);
	const [activity, setActivity] = (0, import_react.useState)(idle);
	const [creator, setCreator] = (0, import_react.useState)(idle);
	(0, import_react.useEffect)(() => {
		if (!query) {
			setResolved(idle);
			return;
		}
		let dead = false;
		setResolved({
			state: "run",
			data: null
		});
		setCore(idle);
		setIntel(idle);
		setMarket(idle);
		setActivity(idle);
		setCreator(idle);
		resolveInput({ data: { q: query } }).then((data) => {
			if (!dead) setResolved({
				state: "done",
				data
			});
		}).catch((err) => {
			if (!dead) setResolved({
				state: "done",
				data: {
					kind: "not_found",
					query,
					message: err instanceof Error ? err.message : "Resolve failed"
				}
			});
		});
		return () => {
			dead = true;
		};
	}, [query]);
	const mint = resolved.data?.kind === "mint" ? resolved.data.address : null;
	(0, import_react.useEffect)(() => {
		if (!mint) return;
		let dead = false;
		setCore({
			state: "run",
			data: null
		});
		setIntel({
			state: "run",
			data: null
		});
		setMarket({
			state: "run",
			data: null
		});
		setActivity({
			state: "run",
			data: null
		});
		const run = async (fn, set) => {
			try {
				const data = await fn();
				if (!dead) set({
					state: "done",
					data
				});
			} catch (err) {
				if (!dead) set({
					state: "done",
					data: null
				});
				console.error(err);
			}
		};
		run(() => fetchMintCore({ data: { mint } }), setCore);
		run(() => fetchMintIntel({ data: { mint } }), setIntel);
		run(() => fetchMintMarket({ data: { mint } }), setMarket);
		run(() => fetchMintActivity({ data: { mint } }), setActivity);
		return () => {
			dead = true;
		};
	}, [mint]);
	const creatorAddress = intel.data?.creator ?? null;
	(0, import_react.useEffect)(() => {
		if (!creatorAddress) return;
		let dead = false;
		setCreator({
			state: "run",
			data: null
		});
		fetchCreator({ data: { address: creatorAddress } }).then((data) => {
			if (!dead) setCreator({
				state: "done",
				data
			});
		}).catch(() => {
			if (!dead) setCreator({
				state: "done",
				data: null
			});
		});
		return () => {
			dead = true;
		};
	}, [creatorAddress]);
	const score = (0, import_react.useMemo)(() => scoreToken({
		core: core.data,
		intel: intel.data,
		market: market.data,
		activity: activity.data,
		creator: creator.data
	}), [
		core.data,
		intel.data,
		market.data,
		activity.data,
		creator.data
	]);
	const verdict = (0, import_react.useMemo)(() => nftVerdict({
		core: core.data,
		intel: intel.data,
		market: market.data,
		activity: activity.data,
		creator: creator.data
	}, score), [
		core.data,
		intel.data,
		market.data,
		activity.data,
		creator.data,
		score
	]);
	(0, import_react.useEffect)(() => {
		if (!mint || !core.data?.ok || core.state !== "done") return;
		const label = core.data.metadata.symbol || core.data.metadata.name || short(mint, 6, 6);
		remember({
			address: mint,
			kind: verdict.applies ? "nft" : "token",
			label,
			score: score.value,
			band: score.classification,
			at: Date.now()
		});
	}, [
		mint,
		core.data,
		core.state,
		score.value,
		score.classification,
		verdict.applies,
		remember
	]);
	if (!query) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Ready"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-2xl font-semibold",
				children: mode === "nft" ? "NFT intelligence" : "Token intelligence"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm leading-relaxed text-muted",
				children: "Paste a mint, a token name, or a transaction signature. Stages below complete only after each provider responds. Missing data stays unknown."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Example, {
					q: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
					label: "USDC",
					to: mode === "nft" ? "/nft" : "/scan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Example, {
					q: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
					label: "BONK",
					to: mode === "nft" ? "/nft" : "/scan"
				})]
			})
		]
	});
	const stages = [
		{
			label: "Resolving the address",
			status: resolved.state === "run" ? "run" : resolved.state === "done" ? "ok" : "wait"
		},
		{
			label: "Inspecting authorities and metadata",
			status: core.state === "idle" ? "wait" : core.state === "run" ? "run" : core.data?.ok ? "ok" : "bad"
		},
		{
			label: "Investigating holders",
			status: mark(intel.state, intel.data?.ok)
		},
		{
			label: "Checking liquidity",
			status: mark(market.state, market.data?.ok)
		},
		{
			label: "Reading recent transactions",
			status: mark(activity.state, activity.data?.ok)
		},
		{
			label: "Investigating creator wallet",
			status: creatorAddress ? mark(creator.state, creator.data?.ok) : intel.state === "done" ? "bad" : "wait"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card relative overflow-hidden p-4",
				"aria-live": "polite",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kicker",
					children: "Scan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-2",
					children: stages.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StagePill, { status: item.status })]
					}, item.label))
				})]
			}),
			resolved.state === "done" && resolved.data && resolved.data.kind !== "mint" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResolveCard, { result: resolved.data }) : null,
			core.data && !core.data.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-lg font-semibold",
						children: "Mint read failed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: core.data.error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-amber",
						children: "No security score was generated."
					})
				]
			}) : null,
			core.data?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-start gap-4 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							value: score.value,
							label: score.status === "insufficient" ? "No score" : score.classification,
							pending: core.state === "run" || intel.state === "run" || market.state === "run"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "kicker",
									children: core.data.recognized ? `Recognized · ${core.data.recognized.issuer}` : core.data.program
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-1 text-2xl font-semibold",
									children: core.data.metadata.symbol || core.data.metadata.name || "Unnamed mint"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "break-all font-mono text-xs text-muted",
									children: core.data.mint
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted",
									children: [
										"Confidence ",
										Math.round(score.confidence * 100),
										"% · checked ",
										ago(core.data.checkedAt)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-muted",
									children: score.disclaimer
								})
							]
						})]
					}), mode === "nft" || verdict.applies ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-xl border border-line bg-ink p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "kicker",
								children: "NFT keep or review"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 text-base font-semibold",
								children: verdict.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-muted",
								children: verdict.explanation
							})
						]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "grid gap-2 sm:grid-cols-3",
					children: score.categories.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "card px-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted",
							children: cat.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 font-mono text-lg",
							children: cat.status === "unknown" || cat.score == null ? "UNKNOWN" : cat.score
						})]
					}, cat.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Authorities"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-3 grid gap-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Mint authority",
									value: showAuth(core.data.mintAuthority)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Freeze authority",
									value: showAuth(core.data.freezeAuthority)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Supply",
									value: core.data.supplyUi ?? "Unknown"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Decimals",
									value: core.data.decimals == null ? "Unknown" : String(core.data.decimals)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Metadata",
									value: core.data.metadata.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Update authority",
									value: core.data.metadata.updateAuthority ?? "Unknown"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Collection",
									value: core.data.metadata.collection === void 0 ? "Unknown" : core.data.metadata.collection === null ? "None on metadata" : `${short(core.data.metadata.collection.key)} · verified ${core.data.metadata.collection.verified ? "yes" : "no"}`
								})
							]
						}),
						core.data.extensions.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 grid gap-2 text-sm text-muted",
							children: core.data.extensions.map((ext) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								ext.name,
								": ",
								ext.summary
							] }, ext.name))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "No token extensions were present on the parsed mint."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Why the score moved"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-3",
						children: score.indicators.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line bg-ink p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-sm font-semibold",
										children: item.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs uppercase text-faint",
										children: item.category
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right font-mono text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: tone(item.severity),
											children: item.severity
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-muted",
											children: item.impact > 0 ? `+${item.impact}` : item.impact
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: item.detection
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 break-all text-xs text-faint",
									children: ["Evidence: ", item.evidence]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-faint",
									children: [
										item.source,
										" · confidence ",
										Math.round(item.confidence * 100),
										"% · ",
										item.action
									]
								})
							]
						}, item.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Holders"
					}), !intel.data?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-amber",
						children: [
							"Holder data unavailable. ",
							intel.data?.error ?? "Still loading or the provider failed.",
							" Concentration is UNKNOWN."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-muted",
							children: [
								intel.data.totalHolders ?? "Unknown",
								" indexed holders · top non-LP ",
								intel.data.top1Pct?.toFixed(2) ?? "unknown",
								"% · source ",
								intel.data.source,
								". LP-tagged rows are pools or lockers when the report exposes them."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 grid gap-2",
							children: intel.data.holders.slice(0, 10).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "grid grid-cols-[1fr_auto] gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "truncate font-mono text-xs",
										children: row.owner ? short(row.owner, 6, 6) : "owner unknown"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 h-1.5 overflow-hidden rounded-full bg-line",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full bg-cyan",
											style: { width: `${Math.min(100, row.pct ?? 0)}%` }
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right font-mono text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: row.pct == null ? "—" : `${row.pct.toFixed(2)}%` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-faint",
										children: row.tags.join(" ") || "wallet"
									})]
								})]
							}, row.tokenAccount))
						}),
						intel.data.externalNotes.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold",
									children: "External notes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-faint",
									children: "Shown as provider text. They do not replace the SOLSCAN score."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 grid gap-2 text-sm text-muted",
									children: intel.data.externalNotes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										note.name,
										" (",
										note.level,
										"): ",
										note.description
									] }, note.name))
								})
							]
						}) : null
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Liquidity"
						}),
						!market.data?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-amber",
							children: ["Market feed unavailable. ", market.data?.error ?? ""]
						}) : !market.data.best ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "No indexed Solana pool. That is not proof a private pool is absent."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid gap-3 text-sm sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Dex",
									value: `${market.data.best.dex} / ${market.data.best.quoteSymbol}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Price",
									value: market.data.best.priceUsd == null ? "Unknown" : `$${market.data.best.priceUsd}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Liquidity",
									value: usd(market.data.best.liquidityUsd)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "24h volume",
									value: usd(market.data.best.volumeH24)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "24h change",
									value: market.data.best.priceChangeH24 == null ? "Unknown" : `${market.data.best.priceChangeH24.toFixed(2)}%`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
									label: "Buys / sells",
									value: `${market.data.best.buysH24 ?? "unknown"} / ${market.data.best.sellsH24 ?? "unknown"}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "text-cyan",
									href: market.data.best.url,
									target: "_blank",
									rel: "noreferrer",
									children: "Open pair on DexScreener"
								})
							]
						}),
						intel.data?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs text-faint",
							children: [
								"RugCheck indexed ",
								intel.data.marketCount ?? "an unknown number of",
								" markets",
								intel.data.launchpad ? ` · launchpad ${intel.data.launchpad}` : "",
								". LP lock ",
								intel.data.lpLockedPct == null ? "UNKNOWN" : `${intel.data.lpLockedPct.toFixed(1)}%`,
								"."
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Recent mint transactions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: activity.data?.note ?? activity.data?.error ?? "Loading the bounded signature window."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 grid gap-2",
							children: (activity.data?.signatures ?? []).slice(0, 8).map((sig) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "truncate font-mono text-cyan",
									href: `https://explorer.solana.com/tx/${sig.signature}`,
									target: "_blank",
									rel: "noreferrer",
									children: short(sig.signature, 8, 6)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-faint",
									children: sig.err ? "failed" : when(sig.blockTime)
								})]
							}, sig.signature))
						})
					]
				}),
				creator.data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Creator snapshot"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 break-all font-mono text-xs",
							children: creator.data.address
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: creator.data.note
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm",
							children: ["SOL ", creator.data.sol == null ? "Unknown" : creator.data.sol.toFixed(4)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/wallet",
							search: { address: creator.data.address },
							className: "mt-3 inline-flex text-sm text-cyan",
							children: "Open wallet forensics"
						})
					]
				}) : null
			] }) : null
		]
	});
}
function mark(state, ok) {
	if (state === "idle") return "wait";
	if (state === "run") return "run";
	return ok ? "ok" : "bad";
}
function StagePill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `font-mono text-xs ${status === "ok" ? "text-good" : status === "bad" ? "text-ember" : status === "run" ? "text-cyan" : "text-faint"}`,
		children: status === "ok" ? "Done" : status === "run" ? "Running" : status === "bad" ? "Unavailable" : "Waiting"
	});
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-xs text-faint",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: "break-all font-mono text-sm",
		children: value
	})] });
}
function showAuth(value) {
	if (value === void 0) return "UNKNOWN";
	if (value === null) return "Revoked";
	return value;
}
function tone(severity) {
	if (severity === "critical" || severity === "high") return "text-ember";
	if (severity === "moderate") return "text-amber";
	if (severity === "unknown") return "text-amber";
	if (severity === "info") return "text-cyan";
	return "text-good";
}
function ResolveCard({ result }) {
	if (result.kind === "candidates") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Pick a mint"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Name and signature searches can match more than one asset. Nothing was scored yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid gap-2",
				children: result.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/scan",
					search: { q: item.address },
					className: "flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: item.symbol
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block font-mono text-xs text-muted",
						children: short(item.address, 6, 6)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-faint",
						children: item.liquidityUsd == null ? item.name : usd(item.liquidityUsd)
					})]
				}) }, item.address))
			})
		]
	});
	if (result.kind === "wallet") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "This address is not a mint"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: result.note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/wallet",
				search: { address: result.address },
				className: "btn btn-primary mt-4",
				children: "Open wallet forensics"
			})
		]
	});
	if (result.kind === "token_account") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Token account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "That address is a token account, not the mint itself."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-col gap-2 sm:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/scan",
					search: { q: result.mint },
					className: "btn btn-primary",
					children: "Scan the mint"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/wallet",
					search: { address: result.owner },
					className: "btn btn-ghost",
					children: "Investigate the owner"
				})]
			})
		]
	});
	if (result.kind !== "not_found") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-lg font-semibold",
			children: "No match"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: result.message
		})]
	});
}
function Example({ q, label, to }) {
	if (to === "/nft") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/nft",
		search: { q },
		className: "btn btn-ghost",
		children: label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/scan",
		search: { q },
		className: "btn btn-ghost",
		children: label
	});
}
export { TokenExperience as t };
