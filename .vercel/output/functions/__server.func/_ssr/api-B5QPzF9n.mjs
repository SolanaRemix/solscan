import { a as string, i as object, t as array } from "../_libs/zod.mjs";
import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/api-B5QPzF9n.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var engine = () => import("./engine.server-D0NhIvEY.mjs");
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
var resolveInput_createServerFn_handler = createServerRpc({
	id: "0c2c066efe3569fbc284c0c929e82365bbd070557348e9e6fe883bd068404a61",
	name: "resolveInput",
	filename: "src/lib/solana/api.ts"
}, (opts) => resolveInput.__executeServer(opts));
var resolveInput = createServerFn({ method: "POST" }).validator(Query).handler(resolveInput_createServerFn_handler, async ({ data }) => (await engine()).resolveInput(data.q));
var fetchMintCore_createServerFn_handler = createServerRpc({
	id: "a4ce496d5b070130db97c196ebda11ce94ed2db7f5a82d361a287dce6f09fdf9",
	name: "fetchMintCore",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchMintCore.__executeServer(opts));
var fetchMintCore = createServerFn({ method: "POST" }).validator(Mint).handler(fetchMintCore_createServerFn_handler, async ({ data }) => (await engine()).fetchMintCore(data.mint));
var fetchMintIntel_createServerFn_handler = createServerRpc({
	id: "4c8597f89025ef233a6f9e96251a90023ee30da464e2d944d87e4593e646c85c",
	name: "fetchMintIntel",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchMintIntel.__executeServer(opts));
var fetchMintIntel = createServerFn({ method: "POST" }).validator(Mint).handler(fetchMintIntel_createServerFn_handler, async ({ data }) => (await engine()).fetchMintIntel(data.mint));
var fetchMintMarket_createServerFn_handler = createServerRpc({
	id: "af842f38005191690c1a47abc968d1bf2ff10c5c6cb1f3e4b8ef86f7fad9a944",
	name: "fetchMintMarket",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchMintMarket.__executeServer(opts));
var fetchMintMarket = createServerFn({ method: "POST" }).validator(Mint).handler(fetchMintMarket_createServerFn_handler, async ({ data }) => (await engine()).fetchMintMarket(data.mint));
var fetchMintActivity_createServerFn_handler = createServerRpc({
	id: "be9aa646d8d4b1c34c26a3d0c6d20fa6f332206b9a655711e6ad6a1df114fc20",
	name: "fetchMintActivity",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchMintActivity.__executeServer(opts));
var fetchMintActivity = createServerFn({ method: "POST" }).validator(Mint).handler(fetchMintActivity_createServerFn_handler, async ({ data }) => (await engine()).fetchMintActivity(data.mint));
var fetchCreator_createServerFn_handler = createServerRpc({
	id: "e56057de0b856b496692afbfbe4e4005596ca77981bb6f55e208fb53bbce9c6e",
	name: "fetchCreator",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchCreator.__executeServer(opts));
var fetchCreator = createServerFn({ method: "POST" }).validator(Address).handler(fetchCreator_createServerFn_handler, async ({ data }) => (await engine()).fetchCreator(data.address));
var fetchWallet_createServerFn_handler = createServerRpc({
	id: "d2ff312416466ae56331843567639003239327d6eeddf792d469d4e5cd8ac442",
	name: "fetchWallet",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchWallet.__executeServer(opts));
var fetchWallet = createServerFn({ method: "POST" }).validator(Address).handler(fetchWallet_createServerFn_handler, async ({ data }) => (await engine()).fetchWallet(data.address));
var fetchRadar_createServerFn_handler = createServerRpc({
	id: "ef6edede55cb8dcaf10286ea1081d81f5bfcf9656c380025e7af87728dc44400",
	name: "fetchRadar",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchRadar.__executeServer(opts));
var fetchRadar = createServerFn({ method: "GET" }).handler(fetchRadar_createServerFn_handler, async () => (await engine()).fetchRadar());
var fetchHealth_createServerFn_handler = createServerRpc({
	id: "82766eff5ea3495ca8f8d564a921f297e10d5221af3043f53f9eb6bac560f13a",
	name: "fetchHealth",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchHealth.__executeServer(opts));
var fetchHealth = createServerFn({ method: "GET" }).handler(fetchHealth_createServerFn_handler, async () => (await engine()).fetchHealth());
var prepareCleanup_createServerFn_handler = createServerRpc({
	id: "8e3efd7b0248dcbae096cf46711e5acdfd11282fae4f8fefeeb67a840354dbcc",
	name: "prepareCleanup",
	filename: "src/lib/solana/api.ts"
}, (opts) => prepareCleanup.__executeServer(opts));
var prepareCleanup = createServerFn({ method: "POST" }).validator(Cleanup).handler(prepareCleanup_createServerFn_handler, async ({ data }) => (await engine()).prepareCleanup(data.owner, data.accounts));
var submitCleanup_createServerFn_handler = createServerRpc({
	id: "65776dd400e3a156bee80738ed00dae0e0b003371175675ffc87a8133cf44796",
	name: "submitCleanup",
	filename: "src/lib/solana/api.ts"
}, (opts) => submitCleanup.__executeServer(opts));
var submitCleanup = createServerFn({ method: "POST" }).validator(Signed).handler(submitCleanup_createServerFn_handler, async ({ data }) => (await engine()).submitCleanup(data.tx));
var portfolio = () => import("./scan-Wvfogpfi.mjs");
var scanPortfolio_createServerFn_handler = createServerRpc({
	id: "701f14ca0c90581712b7f7336f6b97e0995ad970efe263109fcc9045ec3135b1",
	name: "scanPortfolio",
	filename: "src/lib/solana/api.ts"
}, (opts) => scanPortfolio.__executeServer(opts));
var scanPortfolio = createServerFn({ method: "POST" }).validator(Portfolio).handler(scanPortfolio_createServerFn_handler, async ({ data }) => (await portfolio()).scanPortfolio(data.address));
var previewPortfolio_createServerFn_handler = createServerRpc({
	id: "7afe5e8b8901302619942990313da28c3406d5a2fe880c1e6acace3956043129",
	name: "previewPortfolio",
	filename: "src/lib/solana/api.ts"
}, (opts) => previewPortfolio.__executeServer(opts));
var previewPortfolio = createServerFn({ method: "POST" }).validator(Portfolio).handler(previewPortfolio_createServerFn_handler, async ({ data }) => (await portfolio()).previewPortfolio(data.address));
var fetchTicker_createServerFn_handler = createServerRpc({
	id: "3b510562e32a857cf95bca34259b80525c4ea1c5f55b4c43f66d8d9284265fa3",
	name: "fetchTicker",
	filename: "src/lib/solana/api.ts"
}, (opts) => fetchTicker.__executeServer(opts));
var fetchTicker = createServerFn({ method: "GET" }).handler(fetchTicker_createServerFn_handler, async () => {
	const { readTicker } = await import("./ticker-DaJtM3Nf.mjs");
	return readTicker();
});
var inspectMint_createServerFn_handler = createServerRpc({
	id: "2bc7612a95fddb7d79a826870b7699530abc60707ad1992cd0d4ff73e41eb98e",
	name: "inspectMint",
	filename: "src/lib/solana/api.ts"
}, (opts) => inspectMint.__executeServer(opts));
var inspectMint = createServerFn({ method: "POST" }).validator(Inspect).handler(inspectMint_createServerFn_handler, async ({ data }) => (await portfolio()).inspectMint(data.mint));
export { fetchCreator_createServerFn_handler, fetchHealth_createServerFn_handler, fetchMintActivity_createServerFn_handler, fetchMintCore_createServerFn_handler, fetchMintIntel_createServerFn_handler, fetchMintMarket_createServerFn_handler, fetchRadar_createServerFn_handler, fetchTicker_createServerFn_handler, fetchWallet_createServerFn_handler, inspectMint_createServerFn_handler, prepareCleanup_createServerFn_handler, previewPortfolio_createServerFn_handler, resolveInput_createServerFn_handler, scanPortfolio_createServerFn_handler, submitCleanup_createServerFn_handler };
