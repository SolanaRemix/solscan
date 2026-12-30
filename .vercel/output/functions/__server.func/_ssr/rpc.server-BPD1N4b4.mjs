// node_modules/.nitro/vite/services/ssr/assets/rpc.server-BPD1N4b4.js
var DEFAULT_ENDPOINTS = ["https://api.mainnet-beta.solana.com", "https://solana-rpc.publicnode.com"];
var cache = /* @__PURE__ */ new Map();
var inflight = /* @__PURE__ */ new Map();
function endpoints() {
	const configured = [process.env.SOLANA_RPC_URL, process.env.SOLANA_RPC_FALLBACK].map((value) => value?.trim() ?? "").filter((value) => value.startsWith("https://"));
	return [.../* @__PURE__ */ new Set([...configured, ...DEFAULT_ENDPOINTS])];
}
function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
function evictCache() {
	const now = Date.now();
	for (const [key, entry] of cache) if (now - entry.at > 3e5) cache.delete(key);
	while (cache.size > 180) {
		let oldestKey = null;
		let oldestAt = 1e400;
		for (const [key, entry] of cache) if (entry.at < oldestAt) {
			oldestAt = entry.at;
			oldestKey = key;
		}
		if (!oldestKey) break;
		cache.delete(oldestKey);
	}
}
function cached(key, ttlMs, fn) {
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < ttlMs) return Promise.resolve(hit.data);
	return fn().then((data) => {
		cache.set(key, {
			at: Date.now(),
			data
		});
		evictCache();
		return data;
	});
}
async function rpc(method, params, timeoutMs = 12e3) {
	const key = `${method}:${JSON.stringify(params)}`;
	const pending = inflight.get(key);
	if (pending) return pending;
	const request = rpcOnce(method, params, timeoutMs).finally(() => {
		if (inflight.get(key) === request) inflight.delete(key);
	});
	inflight.set(key, request);
	return request;
}
async function rpcOnce(method, params, timeoutMs) {
	const errors = [];
	for (const endpoint of endpoints()) {
		const host = safeHost(endpoint);
		for (let attempt = 0; attempt < 2; attempt++) try {
			const res = await fetch(endpoint, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method,
					params
				}),
				signal: AbortSignal.timeout(timeoutMs)
			});
			if (res.status === 429 || res.status >= 500) {
				errors.push(`${host}: HTTP ${res.status}`);
				await sleep(300 * 2 ** attempt);
				continue;
			}
			const json = await res.json();
			if (json.error || !res.ok) {
				errors.push(`${host}: ${json.error?.message ?? `HTTP ${res.status}`}`);
				break;
			}
			return {
				result: json.result,
				endpoint
			};
		} catch (err) {
			const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
			errors.push(`${host}: ${err instanceof Error ? err.message : "failed"}`);
			if (timedOut || attempt === 1) break;
			await sleep(300);
		}
	}
	throw new Error(errors.join(" | ") || "All Solana RPC endpoints failed");
}
function safeHost(endpoint) {
	try {
		return new URL(endpoint).host;
	} catch {
		return endpoint;
	}
}
async function getAccountInfo(address, encoding = "jsonParsed") {
	const { result, endpoint } = await rpc("getAccountInfo", [address, { encoding }]);
	return {
		slot: result.context?.slot ?? null,
		value: result.value,
		endpoint
	};
}
async function getMultipleAccounts(addresses, encoding = "jsonParsed") {
	if (!addresses.length) return {
		slot: null,
		value: [],
		endpoint: null
	};
	const { result, endpoint } = await rpc("getMultipleAccounts", [addresses, { encoding }]);
	return {
		slot: result.context?.slot ?? null,
		value: result.value,
		endpoint
	};
}
async function getBalance(address) {
	const { result, endpoint } = await rpc("getBalance", [address]);
	return {
		lamports: result.value,
		slot: result.context?.slot ?? null,
		endpoint
	};
}
async function getSignatures(address, limit) {
	const { result, endpoint } = await rpc("getSignaturesForAddress", [address, { limit }]);
	return {
		rows: result ?? [],
		endpoint
	};
}
async function getTokenSupply(mint) {
	const { result, endpoint } = await rpc("getTokenSupply", [mint]);
	return {
		...result.value,
		endpoint
	};
}
function isoNow() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function isHttpsPublic(raw) {
	let url;
	try {
		url = new URL(raw);
	} catch {
		return null;
	}
	if (url.protocol !== "https:") return null;
	const host = url.hostname.toLowerCase();
	if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) return null;
	if (host.includes(":")) return null;
	const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
	if (m) {
		const a = Number(m[1]);
		const b = Number(m[2]);
		if (a === 0 || a === 10 || a === 127 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168 || a >= 224) return null;
	}
	return url;
}
export { getSignatures as a, isoNow as c, getMultipleAccounts as i, rpc as l, getAccountInfo as n, getTokenSupply as o, getBalance as r, isHttpsPublic as s, cached as t };
