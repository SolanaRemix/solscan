import { s as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { g as previewPortfolio, y as scanPortfolio } from "./shell-DLDPZbzJ.mjs";
// node_modules/.nitro/vite/services/ssr/assets/use-portfolio-B78Ff8DS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function clamp(n) {
	return Math.max(0, Math.min(100, Math.round(n)));
}
function categoryOf(value) {
	if (value == null) return "Unknown";
	if (value >= 90) return "Low detected risk";
	if (value >= 75) return "Moderate";
	if (value >= 50) return "Elevated";
	if (value >= 25) return "High";
	return "Critical";
}
function weighted(assets, pick) {
	let covered = 0;
	let weight = 0;
	let acc = 0;
	for (const asset of assets) {
		const dollars = asset.valueUsd ?? 0;
		const score = pick(asset);
		if (dollars <= 0 || score == null) continue;
		covered += dollars;
		weight += dollars;
		acc += dollars * score;
	}
	const total = assets.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
	if (weight <= 0 || total <= 0) return {
		value: null,
		covered: 0,
		weight: total
	};
	return {
		value: acc / weight,
		covered: covered / total,
		weight: total
	};
}
function quantumGauges(report) {
	const assets = report.assets;
	report.checkedAt;
	const health = report.portfolioScore;
	const token = weighted(assets, (asset) => asset.kind === "native" ? null : asset.score.value);
	const liquidity = weighted(assets, (asset) => {
		const row = asset.score.breakdown.find((item) => item.id === "liquidity");
		return row?.status === "scored" ? row.score : null;
	});
	const priced = assets.filter((asset) => (asset.valueUsd ?? 0) > 0);
	const pricedUsd = priced.reduce((sum, asset) => sum + (asset.valueUsd ?? 0), 0);
	const top = priced.reduce((best, asset) => (asset.valueUsd ?? 0) > (best?.valueUsd ?? 0) ? asset : best, null);
	const share = top && pricedUsd > 0 ? (top.valueUsd ?? 0) / pricedUsd : null;
	const denied = report.wallet.maliciousExposure.startsWith("This wallet matches");
	const exposureValue = denied ? 8 : share == null ? null : clamp(100 - Math.max(0, share - .45) * 120);
	const empty = report.hiddenZeroAccounts;
	const hygieneValue = report.ok ? clamp(100 - Math.min(55, empty * 5)) : null;
	return [
		{
			id: "health",
			label: "Portfolio health",
			value: health.value,
			category: health.value == null ? "Unknown" : health.classification,
			confidence: health.confidence,
			factors: health.notes.slice(0, 2)
		},
		{
			id: "token",
			label: "Token security",
			value: token.value == null || token.covered < .5 ? null : clamp(token.value),
			category: token.value == null || token.covered < .5 ? "Unknown" : categoryOf(clamp(token.value)),
			confidence: token.covered < .5 ? Math.round(token.covered * 40) / 100 : Math.min(.8, token.covered),
			factors: [token.value == null ? "No priced token scores were available." : `${Math.round(token.covered * 100)}% of priced value has a token score. Unpriced assets are excluded and are not safe.`]
		},
		{
			id: "liquidity",
			label: "Market liquidity",
			value: liquidity.value == null || liquidity.covered < .5 ? null : clamp(liquidity.value),
			category: liquidity.value == null || liquidity.covered < .5 ? "Unknown" : categoryOf(clamp(liquidity.value)),
			confidence: Math.round(Math.min(.7, liquidity.covered) * 100) / 100,
			factors: [liquidity.covered < .5 ? "Liquidity evidence covers under half of priced value, so this gauge stays unknown." : "Weighted from the liquidity category already scored on each asset. One venue is not the whole market."]
		},
		{
			id: "exposure",
			label: "Wallet exposure",
			value: exposureValue,
			category: denied ? "Critical" : exposureValue == null ? "Unknown" : categoryOf(exposureValue),
			confidence: denied ? .9 : share == null ? .15 : .35,
			factors: [report.wallet.maliciousExposure, share != null && top ? `${top.symbol} is ${Math.round(share * 100)}% of priced value.` : report.wallet.concentration]
		},
		{
			id: "hygiene",
			label: "Account hygiene",
			value: hygieneValue,
			category: hygieneValue == null ? "Unknown" : empty === 0 ? "No empty accounts seen" : "Empty accounts to review",
			confidence: report.ok ? .5 : 0,
			factors: [report.ok ? `${empty} zero-balance token accounts were seen. Rent was not simulated on this screen.` : "The scan did not finish, so account hygiene is unknown."]
		},
		nftGauge(assets)
	];
}
function nftBook(assets) {
	let spam = 0;
	let quote = 0;
	let none = 0;
	for (const asset of assets) {
		if (asset.kind !== "nft") continue;
		const label = nftStance(asset).label;
		if (label === "SPAM / PROMOTIONAL") spam += 1;
		else if (label === "UNVERIFIED") quote += 1;
		else none += 1;
	}
	return {
		count: spam + quote + none,
		spam,
		quote,
		none
	};
}
function nftGauge(assets) {
	const book = nftBook(assets);
	if (book.count === 0) return {
		id: "nft",
		label: "NFT value",
		value: null,
		category: "None held",
		confidence: 0,
		factors: ["No supply-1 collectible was in this scan. No appraisal was invented."]
	};
	if (book.spam > 0) return {
		id: "nft",
		label: "NFT value",
		value: 12,
		category: "Spam present",
		confidence: .55,
		factors: [`${book.spam} of ${book.count} collectibles already carry a critical finding. That is not a sale price.`]
	};
	return {
		id: "nft",
		label: "NFT value",
		value: null,
		category: book.quote ? "Unverified" : "No meaningful market",
		confidence: .15,
		factors: [book.quote ? `${book.quote} collectibles have a quote. No completed sale was checked, so this stays unknown.` : "No defensible price was returned. Asking prices were not treated as wealth."]
	};
}
function nftStance(asset) {
	if (asset.kind !== "nft") return {
		label: "Not an NFT",
		reason: "This row is not a supply-1 collectible."
	};
	if (asset.alerts.critical > 0) return {
		label: "SPAM / PROMOTIONAL",
		reason: "A critical finding is attached. That is not a resale appraisal."
	};
	if (asset.valueUsd == null) return {
		label: "NO MEANINGFUL MARKET",
		reason: "No defensible price was returned. No dollar value was invented."
	};
	return {
		label: "UNVERIFIED",
		reason: "A quote exists. This scan did not verify a completed sale or a collection floor."
	};
}
function shouldApplyReport(expected, actual, cancelled) {
	return !cancelled && expected === actual;
}
function visibleReport(address, report) {
	if (!address || !report || report.address !== address) return null;
	return report;
}
var CACHE = /* @__PURE__ */ new Map();
var REFRESH_MS = 6e4;
function peekAsset(address, mint) {
	if (!address) return null;
	const hit = CACHE.get(address);
	if (!hit || hit.report.address !== address) return null;
	return hit.report.assets.find((asset) => asset.mint === mint) ?? null;
}
function freshCache(address) {
	if (!address) return null;
	const hit = CACHE.get(address);
	if (!hit || hit.report.address !== address || Date.now() - hit.at >= REFRESH_MS) return null;
	return hit;
}
function usePortfolio(address) {
	const seed = freshCache(address);
	const [report, setReport] = (0, import_react.useState)(seed?.report ?? null);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [phase, setPhase] = (0, import_react.useState)(seed ? seed.report.ok ? "ready" : "error" : address ? "loading" : "idle");
	const [error, setError] = (0, import_react.useState)(seed && !seed.report.ok ? seed.report.error ?? "Scan failed" : null);
	const [tick, setTick] = (0, import_react.useState)(0);
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	const [fetchedAt, setFetchedAt] = (0, import_react.useState)(seed?.at ?? null);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setNow(Date.now()), 1e3);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!address) {
			setReport(null);
			setPreview(null);
			setPhase("idle");
			setError(null);
			setFetchedAt(null);
			return;
		}
		let cancel = false;
		let timer = 0;
		const hit = !tick ? freshCache(address) : null;
		if (hit) {
			setReport(hit.report);
			setFetchedAt(hit.at);
			setPreview(null);
			setError(hit.report.ok ? null : hit.report.error ?? "Scan failed");
			setPhase(hit.report.ok ? "ready" : "error");
		} else {
			setReport(null);
			setPreview(null);
			setFetchedAt(null);
			setError(null);
			setPhase("loading");
		}
		const apply = (next, at) => {
			if (!shouldApplyReport(address, next.address, cancel)) return;
			CACHE.set(address, {
				at,
				report: next
			});
			setReport(next);
			setFetchedAt(at);
			setPhase(next.ok ? "ready" : "error");
			setError(next.ok ? null : next.error ?? "Scan failed");
		};
		const run = async (force) => {
			const hit = CACHE.get(address);
			if (!force && hit && Date.now() - hit.at < REFRESH_MS) {
				apply(hit.report, hit.at);
				return;
			}
			setPhase((current) => current === "ready" ? current : "loading");
			setError(null);
			try {
				const discovered = await previewPortfolio({ data: { address } });
				if (cancel) return;
				setPreview(discovered);
				const next = await scanPortfolio({ data: { address } });
				apply(next, Date.now());
			} catch (err) {
				if (cancel) return;
				setPhase("error");
				setError(err instanceof Error ? err.message : "Scan failed");
			}
		};
		const arm = () => {
			window.clearTimeout(timer);
			if (document.visibilityState === "hidden") return;
			timer = window.setTimeout(() => {
				run(true).finally(() => {
					if (!cancel) arm();
				});
			}, REFRESH_MS);
		};
		run(tick > 0).finally(() => {
			if (!cancel) arm();
		});
		const onVisibility = () => {
			if (document.visibilityState === "hidden") {
				window.clearTimeout(timer);
				return;
			}
			const hit = CACHE.get(address);
			if (!hit || Date.now() - hit.at >= REFRESH_MS) {
				run(true).finally(() => {
					if (!cancel) arm();
				});
				return;
			}
			arm();
		};
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			cancel = true;
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [address, tick]);
	const shown = visibleReport(address, report);
	return {
		report: shown,
		preview: shown ? preview : null,
		phase: !address ? "idle" : shown ? phase : phase === "error" && !report ? "error" : "loading",
		error: shown || phase === "error" && !report ? error : null,
		now,
		fetchedAt,
		refresh: () => {
			if (address) CACHE.delete(address);
			setTick((value) => value + 1);
		}
	};
}
export { usePortfolio as a, quantumGauges as i, nftStance as n, peekAsset as r, nftBook as t };
