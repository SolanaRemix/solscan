import { i as getPrices, t as WSOL } from "./discover-DfzYJ4uy.mjs";
// node_modules/.nitro/vite/services/ssr/assets/ticker-DaJtM3Nf.js
var WBTC = "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh";
var WETH = "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs";
async function readTicker(now = Date.now()) {
	const ids = [
		WSOL,
		WBTC,
		WETH
	];
	const priced = await getPrices(ids);
	const labels = {
		[WSOL]: "SOL",
		[WBTC]: "WBTC",
		[WETH]: "WETH"
	};
	return ids.map((mint) => {
		const quote = priced.quotes.get(mint);
		const observedAt = quote?.observedAt ?? null;
		const age = observedAt ? now - new Date(observedAt).getTime() : 1e400;
		const status = priced.error && quote?.usd == null ? "OFFLINE" : age > 18e4 ? "STALE" : "DELAYED";
		return {
			symbol: labels[mint] ?? mint,
			mint,
			usd: quote?.usd ?? null,
			change24h: quote?.change24h ?? null,
			observedAt,
			status,
			source: quote?.usd == null ? priced.error ?? "Jupiter Price API V3" : "Jupiter Price API V3"
		};
	});
}
export { readTicker };
