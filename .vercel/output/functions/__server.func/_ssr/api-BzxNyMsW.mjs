import { a as string, i as object, t as array } from "../_libs/zod.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-BzxNyMsW.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var Query = object({ q: string().min(1).max(200) });
var Mint = object({ mint: string().min(32).max(50) });
var Address = object({ address: string().min(32).max(50) });
var Cleanup = object({
	owner: string().min(32).max(50),
	accounts: array(string().min(32).max(50)).min(1).max(12)
});
var Signed = object({ tx: string().min(20).max(2e4) });
var Portfolio = object({ address: string().min(32).max(50) });
var Inspect = object({ mint: string().min(32).max(50) });
var resolveInput = createServerFn({ method: "POST" }).validator(Query).handler(createSsrRpc("0c2c066efe3569fbc284c0c929e82365bbd070557348e9e6fe883bd068404a61"));
var fetchMintCore = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("a4ce496d5b070130db97c196ebda11ce94ed2db7f5a82d361a287dce6f09fdf9"));
var fetchMintIntel = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("4c8597f89025ef233a6f9e96251a90023ee30da464e2d944d87e4593e646c85c"));
var fetchMintMarket = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("af842f38005191690c1a47abc968d1bf2ff10c5c6cb1f3e4b8ef86f7fad9a944"));
var fetchMintActivity = createServerFn({ method: "POST" }).validator(Mint).handler(createSsrRpc("be9aa646d8d4b1c34c26a3d0c6d20fa6f332206b9a655711e6ad6a1df114fc20"));
var fetchCreator = createServerFn({ method: "POST" }).validator(Address).handler(createSsrRpc("e56057de0b856b496692afbfbe4e4005596ca77981bb6f55e208fb53bbce9c6e"));
var fetchWallet = createServerFn({ method: "POST" }).validator(Address).handler(createSsrRpc("d2ff312416466ae56331843567639003239327d6eeddf792d469d4e5cd8ac442"));
var fetchRadar = createServerFn({ method: "GET" }).handler(createSsrRpc("ef6edede55cb8dcaf10286ea1081d81f5bfcf9656c380025e7af87728dc44400"));
var fetchHealth = createServerFn({ method: "GET" }).handler(createSsrRpc("82766eff5ea3495ca8f8d564a921f297e10d5221af3043f53f9eb6bac560f13a"));
var prepareCleanup = createServerFn({ method: "POST" }).validator(Cleanup).handler(createSsrRpc("8e3efd7b0248dcbae096cf46711e5acdfd11282fae4f8fefeeb67a840354dbcc"));
var submitCleanup = createServerFn({ method: "POST" }).validator(Signed).handler(createSsrRpc("65776dd400e3a156bee80738ed00dae0e0b003371175675ffc87a8133cf44796"));
var scanPortfolio = createServerFn({ method: "POST" }).validator(Portfolio).handler(createSsrRpc("701f14ca0c90581712b7f7336f6b97e0995ad970efe263109fcc9045ec3135b1"));
var previewPortfolio = createServerFn({ method: "POST" }).validator(Portfolio).handler(createSsrRpc("7afe5e8b8901302619942990313da28c3406d5a2fe880c1e6acace3956043129"));
var fetchTicker = createServerFn({ method: "GET" }).handler(createSsrRpc("3b510562e32a857cf95bca34259b80525c4ea1c5f55b4c43f66d8d9284265fa3"));
var inspectMint = createServerFn({ method: "POST" }).validator(Inspect).handler(createSsrRpc("2bc7612a95fddb7d79a826870b7699530abc60707ad1992cd0d4ff73e41eb98e"));
export { fetchMintIntel as a, fetchTicker as c, prepareCleanup as d, previewPortfolio as f, submitCleanup as h, fetchMintCore as i, fetchWallet as l, scanPortfolio as m, fetchHealth as n, fetchMintMarket as o, resolveInput as p, fetchMintActivity as r, fetchRadar as s, fetchCreator as t, inspectMint as u };
