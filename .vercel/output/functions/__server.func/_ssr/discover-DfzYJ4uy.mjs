import { c as TOKEN_PROGRAM, s as TOKEN_2022 } from "./known-CG8QtSLK.mjs";
import { c as isoNow, l as rpc, t as cached } from "./rpc.server-BPD1N4b4.mjs";
import { i as PublicKey } from "../_libs/@jup-ag/wallet-adapter.mjs";
// node_modules/.nitro/vite/services/ssr/assets/discover-DfzYJ4uy.js
var PRICE = "https://lite-api.jup.ag/price/v3";
var memory = /* @__PURE__ */ new Map();
var TTL = 3e4;
async function getPrices(mints) {
	const quotes = /* @__PURE__ */ new Map();
	const missing = [];
	const now = Date.now();
	for (const mint of mints) {
		const hit = memory.get(mint);
		if (!hit || now - hit.at > TTL) missing.push(mint);
		else quotes.set(mint, toQuote(hit.row, new Date(hit.at).toISOString()));
	}
	let error;
	for (let i = 0; i < missing.length; i += 50) {
		const batch = missing.slice(i, i + 50);
		try {
			const payload = await cached(`jup-price:${batch.slice().sort().join(",")}`, TTL, () => fetchPrices(batch));
			const observedAt = isoNow();
			for (const mint of batch) {
				const row = payload[mint] ?? null;
				memory.set(mint, {
					at: Date.now(),
					row
				});
				quotes.set(mint, toQuote(row, observedAt));
			}
		} catch (err) {
			error = err instanceof Error ? err.message : "Jupiter price failed";
			const observedAt = isoNow();
			for (const mint of batch) if (!quotes.has(mint)) quotes.set(mint, unpriced(observedAt));
		}
	}
	return {
		quotes,
		error
	};
}
function toQuote(row, observedAt) {
	if (!row || typeof row.usdPrice !== "number" || !Number.isFinite(row.usdPrice)) return unpriced(observedAt);
	return {
		usd: row.usdPrice,
		change24h: typeof row.priceChange24h === "number" ? row.priceChange24h : null,
		source: "Jupiter Price API V3",
		observedAt,
		blockId: typeof row.blockId === "number" ? row.blockId : null,
		freshness: "live"
	};
}
function unpriced(observedAt) {
	return {
		usd: null,
		change24h: null,
		source: "Jupiter Price API V3",
		observedAt,
		blockId: null,
		freshness: "unpriced"
	};
}
async function fetchPrices(mints) {
	const url = `${PRICE}?ids=${encodeURIComponent(mints.join(","))}`;
	const res = await fetch(url, {
		signal: AbortSignal.timeout(12e3),
		headers: { accept: "application/json" }
	});
	if (!res.ok) throw new Error(`Jupiter Price API V3 HTTP ${res.status}`);
	const json = await res.json();
	if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error("Jupiter Price API V3 returned an unexpected payload");
	return json;
}
var WSOL = "So11111111111111111111111111111111111111112";
function asAddress(value) {
	try {
		return new PublicKey(value.trim()).toBase58();
	} catch {
		return null;
	}
}
async function discoverWallet(address) {
	const sources = [];
	let lamports = null;
	let slot = null;
	try {
		const { result, endpoint } = await rpc("getBalance", [address, { commitment: "finalized" }], 12e3);
		lamports = result.value;
		slot = result.context?.slot ?? null;
		sources.push({
			name: "SOL balance",
			status: "ok",
			detail: new URL(endpoint).host
		});
	} catch (err) {
		sources.push({
			name: "SOL balance",
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	const grouped = /* @__PURE__ */ new Map();
	let zeroAccounts = 0;
	let failedProgram = false;
	for (const program of [{
		id: TOKEN_PROGRAM,
		name: "spl-token"
	}, {
		id: TOKEN_2022,
		name: "token-2022"
	}]) try {
		const { result, endpoint } = await rpc("getTokenAccountsByOwner", [
			address,
			{ programId: program.id },
			{
				encoding: "base64",
				commitment: "finalized",
				dataSlice: {
					offset: 0,
					length: 72
				}
			}
		], 2e4);
		sources.push({
			name: `${program.name} accounts`,
			status: "ok",
			detail: `${result.value.length} via ${new URL(endpoint).host}`
		});
		for (const row of result.value) {
			const raw = Buffer.from(row.account.data?.[0] ?? "", "base64");
			if (raw.length < 72) continue;
			const mint = new PublicKey(raw.subarray(0, 32)).toBase58();
			const amount = raw.readBigUInt64LE(64);
			if (amount === 0n) {
				zeroAccounts += 1;
				continue;
			}
			const prev = grouped.get(mint);
			if (prev) {
				prev.raw += amount;
				prev.accounts += 1;
			} else grouped.set(mint, {
				mint,
				raw: amount,
				accounts: 1,
				program: program.name
			});
		}
	} catch (err) {
		failedProgram = true;
		sources.push({
			name: `${program.name} accounts`,
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	return {
		lamports,
		slot,
		zeroAccounts,
		holdings: [...grouped.values()],
		failedProgram,
		sources
	};
}
export { getPrices as i, asAddress as n, discoverWallet as r, WSOL as t };
