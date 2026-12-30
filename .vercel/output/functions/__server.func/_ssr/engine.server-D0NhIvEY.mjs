import { a as Transaction, i as PublicKey, o as TransactionInstruction } from "../_libs/@jup-ag/wallet-adapter.mjs";
import { a as RECOGNIZED_MINTS, c as TOKEN_PROGRAM, i as NETWORK_FEE_LAMPORTS, n as DENYLIST_WALLETS, r as METADATA_PROGRAM, s as TOKEN_2022 } from "./known-CG8QtSLK.mjs";
import { a as getSignatures, c as isoNow, i as getMultipleAccounts, l as rpc, n as getAccountInfo, o as getTokenSupply, r as getBalance, s as isHttpsPublic, t as cached } from "./rpc.server-BPD1N4b4.mjs";
// node_modules/.nitro/vite/services/ssr/assets/engine.server-D0NhIvEY.js
var META = new PublicKey(METADATA_PROGRAM);
function encode32(bytes) {
	return new PublicKey(bytes).toBase58();
}
function pubkeyOf(value) {
	try {
		return new PublicKey(value);
	} catch {
		return null;
	}
}
function mapSigs(rows) {
	return rows.map((row) => ({
		signature: row.signature,
		slot: row.slot ?? null,
		blockTime: row.blockTime ?? null,
		err: Boolean(row.err)
	}));
}
function readString(buf, offset) {
	if (offset + 4 > buf.length) return null;
	const len = buf.readUInt32LE(offset);
	offset += 4;
	if (len > 512 || offset + len > buf.length) return null;
	return [buf.subarray(offset, offset + len).toString("utf8").replace(/\0/g, "").trim(), offset + len];
}
function parseMetadata(buf) {
	if (buf.length < 70 || buf[0] !== 4) return null;
	let offset = 1;
	const updateAuthority = encode32(buf.subarray(offset, offset + 32));
	offset += 32;
	offset += 32;
	const name = readString(buf, offset);
	if (!name) return null;
	offset = name[1];
	const symbol = readString(buf, offset);
	if (!symbol) return null;
	offset = symbol[1];
	const uri = readString(buf, offset);
	if (!uri) return null;
	offset = uri[1];
	if (offset + 2 > buf.length) return null;
	const sellerFeeBps = buf.readUInt16LE(offset);
	offset += 2;
	const creators = [];
	if (offset >= buf.length) return {
		updateAuthority,
		name: name[0],
		symbol: symbol[0],
		uri: uri[0],
		sellerFeeBps,
		creators,
		mutable: null,
		collection: void 0
	};
	const creatorOpt = buf[offset];
	offset += 1;
	if (creatorOpt === 1) {
		if (offset + 4 > buf.length) return null;
		const count = buf.readUInt32LE(offset);
		offset += 4;
		if (count > 8) return null;
		for (let i = 0; i < count; i++) {
			if (offset + 34 > buf.length) return null;
			creators.push({
				address: encode32(buf.subarray(offset, offset + 32)),
				verified: buf[offset + 32] === 1,
				share: buf[offset + 33] ?? 0
			});
			offset += 34;
		}
	} else if (creatorOpt !== 0) return {
		updateAuthority,
		name: name[0],
		symbol: symbol[0],
		uri: uri[0],
		sellerFeeBps,
		creators,
		mutable: null,
		collection: void 0
	};
	if (offset + 1 >= buf.length) return {
		updateAuthority,
		name: name[0],
		symbol: symbol[0],
		uri: uri[0],
		sellerFeeBps,
		creators,
		mutable: null,
		collection: void 0
	};
	offset += 1;
	const mutable = buf[offset] === 1;
	return {
		updateAuthority,
		name: name[0],
		symbol: symbol[0],
		uri: uri[0],
		sellerFeeBps,
		creators,
		mutable,
		collection: void 0
	};
}
async function fetchJsonMeta(uri) {
	const rewritten = uri.startsWith("ipfs://") ? `https://ipfs.io/ipfs/${uri.slice(7)}` : uri;
	const url = isHttpsPublic(rewritten);
	if (!url) return null;
	const res = await fetch(url, {
		redirect: "manual",
		signal: AbortSignal.timeout(4500)
	});
	if (!res.ok) return null;
	const text = await res.text();
	if (text.length > 2e5) return null;
	const json = JSON.parse(text);
	let image = typeof json.image === "string" ? json.image : void 0;
	if (image?.startsWith("ipfs://")) image = `https://ipfs.io/ipfs/${image.slice(7)}`;
	if (image && !isHttpsPublic(image)) image = void 0;
	return {
		description: typeof json.description === "string" ? json.description.slice(0, 280) : void 0,
		image
	};
}
function extensionFacts(info) {
	const raw = info?.extensions;
	if (!Array.isArray(raw)) return [];
	return raw.map((item) => {
		const row = item;
		const name = row.extension ?? "unknown";
		const state = row.state ?? {};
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
function num(value) {
	const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
	return Number.isFinite(n) ? n : null;
}
async function fetchMintCore(mint) {
	const key = pubkeyOf(mint);
	if (!key) return failCore(mint, "That is not a valid Solana address.");
	return cached(`core:${key.toBase58()}`, 45e3, () => loadCore(key.toBase58()));
}
function failCore(mint, error) {
	return {
		ok: false,
		error,
		mint,
		slot: null,
		program: "unknown",
		programId: null,
		decimals: null,
		supplyRaw: null,
		supplyUi: null,
		mintAuthority: void 0,
		freezeAuthority: void 0,
		isInitialized: null,
		extensions: [],
		metadata: {
			status: "unavailable",
			error
		},
		recognized: RECOGNIZED_MINTS[mint] ?? null,
		checkedAt: isoNow(),
		endpoint: null
	};
}
async function loadCore(mint) {
	const checkedAt = isoNow();
	const recognized = RECOGNIZED_MINTS[mint] ?? null;
	try {
		const [pda] = PublicKey.findProgramAddressSync([
			Buffer.from("metadata"),
			META.toBuffer(),
			new PublicKey(mint).toBuffer()
		], META);
		const [account, metaAccount] = await Promise.all([getAccountInfo(mint, "jsonParsed"), getAccountInfo(pda.toBase58(), "base64").catch(() => null)]);
		const value = account.value;
		if (!value) return {
			...failCore(mint, "No account exists at this address."),
			checkedAt,
			endpoint: account.endpoint
		};
		const programId = value.owner;
		const program = programId === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" ? "spl-token" : programId === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" ? "token-2022" : "unknown";
		const parsed = !Array.isArray(value.data) ? value.data.parsed : void 0;
		if (parsed?.type !== "mint" || !parsed.info) return {
			...failCore(mint, "This account is not a token mint."),
			checkedAt,
			programId,
			endpoint: account.endpoint,
			slot: account.slot
		};
		const info = parsed.info;
		let supplyRaw = typeof info.supply === "string" || typeof info.supply === "number" ? String(info.supply) : null;
		let decimals = num(info.decimals);
		let supplyUi = null;
		try {
			const supply = await getTokenSupply(mint);
			supplyRaw = supply.amount;
			decimals = supply.decimals;
			supplyUi = supply.uiAmountString ?? null;
		} catch {
			if (supplyRaw && decimals != null) {
				const base = 10 ** decimals;
				supplyUi = (Number(supplyRaw) / base).toString();
			}
		}
		const metadata = await readMetadata(metaAccount?.value ?? null, info);
		return {
			ok: true,
			mint,
			slot: account.slot,
			program,
			programId,
			decimals,
			supplyRaw,
			supplyUi,
			mintAuthority: info.mintAuthority === void 0 ? void 0 : info.mintAuthority,
			freezeAuthority: info.freezeAuthority === void 0 ? void 0 : info.freezeAuthority,
			isInitialized: typeof info.isInitialized === "boolean" ? info.isInitialized : null,
			extensions: extensionFacts(info),
			metadata,
			recognized,
			checkedAt,
			endpoint: account.endpoint
		};
	} catch (err) {
		return failCore(mint, err instanceof Error ? err.message : "Mint read failed");
	}
}
async function readMetadata(account, info) {
	const ext = Array.isArray(info.extensions) ? info.extensions.find((e) => e.extension === "tokenMetadata") : void 0;
	if (!account) {
		if (ext?.state) return {
			status: "ok",
			source: "Token-2022 tokenMetadata",
			name: String(ext.state.name ?? ""),
			symbol: String(ext.state.symbol ?? ""),
			uri: typeof ext.state.uri === "string" ? ext.state.uri : void 0,
			updateAuthority: typeof ext.state.updateAuthority === "string" ? ext.state.updateAuthority : null,
			mutable: null
		};
		return { status: "missing" };
	}
	const data = account.data;
	if (!Array.isArray(data) || typeof data[0] !== "string") return {
		status: "unparsed",
		error: "Unexpected metadata encoding"
	};
	const parsed = parseMetadata(Buffer.from(data[0], "base64"));
	if (!parsed) return {
		status: "unparsed",
		error: "Metadata bytes did not match the expected layout"
	};
	let image;
	let description;
	if (parsed.uri) try {
		const json = await fetchJsonMeta(parsed.uri);
		image = json?.image;
		description = json?.description;
	} catch {
		image = void 0;
	}
	return {
		status: "ok",
		source: "Metaplex metadata account",
		name: parsed.name,
		symbol: parsed.symbol,
		uri: parsed.uri,
		image,
		description,
		updateAuthority: parsed.updateAuthority,
		mutable: parsed.mutable,
		sellerFeeBps: parsed.sellerFeeBps,
		creators: parsed.creators,
		collection: parsed.collection
	};
}
async function fetchMintIntel(mint) {
	const key = pubkeyOf(mint);
	if (!key) return {
		ok: false,
		error: "Invalid mint",
		source: "RugCheck",
		checkedAt: isoNow(),
		totalHolders: null,
		holders: [],
		top1Pct: null,
		top10Pct: null,
		creator: null,
		creatorPct: null,
		rugged: null,
		externalNotes: [],
		marketCount: null,
		marketTypes: [],
		lpLockedPct: null,
		launchpad: null,
		graphInsiders: null,
		mintAuthority: void 0,
		freezeAuthority: void 0
	};
	return cached(`intel:${key.toBase58()}`, 6e4, () => loadIntel(key.toBase58()));
}
async function loadIntel(mint) {
	const base = {
		source: "RugCheck public report",
		checkedAt: isoNow(),
		totalHolders: null,
		holders: [],
		top1Pct: null,
		top10Pct: null,
		creator: null,
		creatorPct: null,
		rugged: null,
		externalNotes: [],
		marketCount: null,
		marketTypes: [],
		lpLockedPct: null,
		launchpad: null,
		graphInsiders: null,
		mintAuthority: void 0,
		freezeAuthority: void 0
	};
	try {
		const res = await fetch(`https://api.rugcheck.xyz/v1/tokens/${mint}/report`, {
			signal: AbortSignal.timeout(12e3),
			headers: { accept: "application/json" }
		});
		if (!res.ok) return {
			...base,
			ok: false,
			error: `RugCheck HTTP ${res.status}. Holder concentration is UNKNOWN.`
		};
		const report = await res.json();
		const lp = /* @__PURE__ */ new Set();
		const types = /* @__PURE__ */ new Map();
		for (const market of report.markets ?? []) {
			if (market.pubkey) lp.add(market.pubkey);
			if (market.liquidityA) lp.add(market.liquidityA);
			if (market.liquidityB) lp.add(market.liquidityB);
			const t = market.marketType ?? "unknown";
			types.set(t, (types.get(t) ?? 0) + 1);
		}
		const holders = (report.topHolders ?? []).slice(0, 20).map((row) => {
			const tags = [];
			if (row.address && lp.has(row.address)) tags.push("lp");
			if (row.owner && lp.has(row.owner)) tags.push("lp");
			if (row.insider) tags.push("insider");
			if (report.creator && row.owner === report.creator) tags.push("creator");
			return {
				tokenAccount: row.address ?? "",
				owner: row.owner ?? null,
				uiAmount: row.uiAmountString ?? (row.uiAmount != null ? String(row.uiAmount) : "unknown"),
				pct: num(row.pct),
				tags
			};
		});
		const ranked = holders.filter((h) => h.pct != null && !h.tags.includes("lp"));
		const pool = ranked.length ? ranked : holders;
		const top1Pct = pool[0]?.pct ?? null;
		const top10Pct = pool.slice(0, 10).reduce((sum, h) => sum + (h.pct ?? 0), 0) || null;
		let creatorPct = null;
		if (report.creatorBalance != null && report.token?.supply) {
			creatorPct = report.creatorBalance / report.token.supply * 100;
			if (!Number.isFinite(creatorPct)) creatorPct = null;
		}
		return {
			ok: true,
			...base,
			totalHolders: num(report.totalHolders),
			holders,
			top1Pct,
			top10Pct,
			creator: report.creator ?? null,
			creatorPct,
			rugged: typeof report.rugged === "boolean" ? report.rugged : null,
			externalNotes: (report.risks ?? []).slice(0, 8).map((risk) => ({
				name: risk.name ?? "Note",
				level: risk.level ?? "info",
				description: risk.description ?? ""
			})),
			marketCount: report.markets?.length ?? null,
			marketTypes: [...types.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([type, count]) => ({
				type,
				count
			})),
			lpLockedPct: num(report.lpLockedPct),
			launchpad: report.launchpad?.name ?? report.deployPlatform ?? null,
			graphInsiders: num(report.graphInsidersDetected),
			mintAuthority: report.token ? report.token.mintAuthority ?? null : void 0,
			freezeAuthority: report.token ? report.token.freezeAuthority ?? null : void 0
		};
	} catch (err) {
		return {
			...base,
			ok: false,
			error: err instanceof Error ? err.message : "RugCheck failed"
		};
	}
}
async function fetchMintMarket(mint) {
	const key = pubkeyOf(mint);
	if (!key) return {
		ok: false,
		error: "Invalid mint",
		source: "DexScreener",
		checkedAt: isoNow(),
		pairs: [],
		best: null
	};
	return cached(`mkt:${key.toBase58()}`, 4e4, () => loadMarket(key.toBase58()));
}
async function loadMarket(mint) {
	const checkedAt = isoNow();
	try {
		const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`, { signal: AbortSignal.timeout(1e4) });
		if (!res.ok) return {
			ok: false,
			error: `DexScreener HTTP ${res.status}`,
			source: "DexScreener",
			checkedAt,
			pairs: [],
			best: null
		};
		const pairs = ((await res.json()).pairs ?? []).filter((pair) => pair.chainId === "solana" && pair.pairAddress).map((pair) => ({
			dex: pair.dexId ?? "unknown",
			pairAddress: pair.pairAddress ?? "",
			quoteSymbol: pair.quoteToken?.symbol ?? "?",
			priceUsd: num(pair.priceUsd),
			liquidityUsd: num(pair.liquidity?.usd),
			volumeH24: num(pair.volume?.h24),
			priceChangeH24: num(pair.priceChange?.h24),
			buysH24: num(pair.txns?.h24?.buys),
			sellsH24: num(pair.txns?.h24?.sells),
			pairCreatedAt: num(pair.pairCreatedAt),
			url: pair.url ?? `https://dexscreener.com/solana/${pair.pairAddress}`
		})).sort((a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0)).slice(0, 6);
		return {
			ok: true,
			source: "DexScreener",
			checkedAt,
			pairs,
			best: pairs[0] ?? null
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : "DexScreener failed",
			source: "DexScreener",
			checkedAt,
			pairs: [],
			best: null
		};
	}
}
async function fetchMintActivity(mint) {
	const key = pubkeyOf(mint);
	const limit = 25;
	if (!key) return {
		ok: false,
		error: "Invalid mint",
		source: "Solana RPC",
		checkedAt: isoNow(),
		limit,
		returned: 0,
		note: "",
		signatures: []
	};
	return cached(`act:${key.toBase58()}`, 3e4, async () => {
		const checkedAt = isoNow();
		try {
			const { rows, endpoint } = await getSignatures(key.toBase58(), limit);
			return {
				ok: true,
				source: `Solana RPC getSignaturesForAddress (${new URL(endpoint).host})`,
				checkedAt,
				limit,
				returned: rows.length,
				note: rows.length < limit ? `RPC returned ${rows.length} signatures, fewer than the page size. That still does not prove these are the original launch transactions.` : `Only the latest ${limit} signatures were requested. Earlier history, including the creation transaction, is UNKNOWN when the mint has more activity.`,
				signatures: mapSigs(rows)
			};
		} catch (err) {
			return {
				ok: false,
				error: err instanceof Error ? err.message : "Signature lookup failed",
				source: "Solana RPC",
				checkedAt,
				limit,
				returned: 0,
				note: "Transaction history is UNKNOWN.",
				signatures: []
			};
		}
	});
}
async function fetchCreator(address) {
	const key = pubkeyOf(address);
	if (!key) return {
		ok: false,
		address,
		error: "Invalid address",
		sol: null,
		signatures: [],
		note: "",
		checkedAt: isoNow()
	};
	return cached(`creator:${key.toBase58()}`, 3e4, async () => {
		const checkedAt = isoNow();
		try {
			const [bal, sigs] = await Promise.all([getBalance(key.toBase58()), getSignatures(key.toBase58(), 15)]);
			return {
				ok: true,
				address: key.toBase58(),
				sol: bal.lamports / 1e9,
				signatures: mapSigs(sigs.rows),
				note: "Latest 15 signatures only. Funding source, prior tokens, and wallet age are UNKNOWN beyond this window.",
				checkedAt
			};
		} catch (err) {
			return {
				ok: false,
				address: key.toBase58(),
				error: err instanceof Error ? err.message : "Creator lookup failed",
				sol: null,
				signatures: [],
				note: "Creator history UNKNOWN.",
				checkedAt
			};
		}
	});
}
async function resolveInput(raw) {
	const query = raw.trim();
	if (!query) return {
		kind: "not_found",
		query,
		message: "Enter a mint, wallet, transaction, or token name."
	};
	const key = pubkeyOf(query);
	if (key) return resolveAccount(key.toBase58());
	if (/^[1-9A-HJ-NP-Za-km-z]{80,100}$/.test(query)) return resolveSignature(query);
	return searchName(query);
}
async function resolveAccount(address) {
	try {
		const value = (await getAccountInfo(address, "jsonParsed")).value;
		if (!value) return {
			kind: "wallet",
			address,
			accountOwner: null,
			note: "No account is currently stored at this address. It can still be a wallet that has never paid rent."
		};
		const parsed = !Array.isArray(value.data) ? value.data.parsed : void 0;
		if (parsed?.type === "mint") return {
			kind: "mint",
			address
		};
		if (parsed?.type === "account" && parsed.info) {
			const info = parsed.info;
			if (info.mint && info.owner) return {
				kind: "token_account",
				mint: info.mint,
				owner: info.owner
			};
		}
		return {
			kind: "wallet",
			address,
			accountOwner: value.owner,
			note: value.owner === "11111111111111111111111111111111" ? "System-owned account. Scanning as a wallet." : `Account owner is ${value.owner}. SOL balance and token accounts will still be read. This may be a program or PDA, not a user wallet.`
		};
	} catch (err) {
		return {
			kind: "not_found",
			query: address,
			message: err instanceof Error ? err.message : "Lookup failed"
		};
	}
}
async function resolveSignature(signature) {
	try {
		const { result } = await rpc("getTransaction", [signature, {
			encoding: "jsonParsed",
			maxSupportedTransactionVersion: 0
		}]);
		if (!result) return {
			kind: "not_found",
			query: signature,
			message: "Transaction was not found on the RPC."
		};
		const mints = /* @__PURE__ */ new Set();
		for (const row of result.meta?.preTokenBalances ?? []) if (row.mint) mints.add(row.mint);
		for (const row of result.meta?.postTokenBalances ?? []) if (row.mint) mints.add(row.mint);
		const items = [...mints].slice(0, 8).map((address) => ({
			address,
			symbol: RECOGNIZED_MINTS[address]?.symbol ?? "MINT",
			name: "From transaction",
			liquidityUsd: null
		}));
		if (items.length === 1) return {
			kind: "mint",
			address: items[0].address
		};
		if (items.length > 1) return {
			kind: "candidates",
			query: signature,
			items
		};
		return {
			kind: "not_found",
			query: signature,
			message: "That transaction has no SPL token balance changes we could read."
		};
	} catch (err) {
		return {
			kind: "not_found",
			query: signature,
			message: err instanceof Error ? err.message : "Transaction lookup failed"
		};
	}
}
async function searchName(query) {
	try {
		const res = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(1e4) });
		if (!res.ok) return {
			kind: "not_found",
			query,
			message: `Name search failed (HTTP ${res.status}).`
		};
		const json = await res.json();
		const seen = /* @__PURE__ */ new Set();
		const items = [];
		for (const pair of json.pairs ?? []) {
			if (pair.chainId !== "solana") continue;
			const address = pair.baseToken?.address;
			if (!address || seen.has(address)) continue;
			seen.add(address);
			items.push({
				address,
				symbol: pair.baseToken?.symbol ?? "?",
				name: pair.baseToken?.name ?? "Unknown",
				liquidityUsd: num(pair.liquidity?.usd)
			});
			if (items.length >= 8) break;
		}
		if (!items.length) return {
			kind: "not_found",
			query,
			message: "No Solana token matched that name on DexScreener."
		};
		return {
			kind: "candidates",
			query,
			items
		};
	} catch (err) {
		return {
			kind: "not_found",
			query,
			message: err instanceof Error ? err.message : "Search failed"
		};
	}
}
function formatUnits(raw, decimals) {
	const base = 10n ** BigInt(decimals);
	const whole = raw / base;
	const frac = raw % base;
	if (decimals === 0) return whole.toString();
	const fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
	return fracStr ? `${whole}.${fracStr}` : whole.toString();
}
async function fetchWallet(address) {
	const key = pubkeyOf(address);
	if (!key) return emptyWallet(address, "Invalid Solana address.");
	return loadWallet(key.toBase58());
}
function emptyWallet(address, error) {
	return {
		address,
		ok: false,
		error,
		checkedAt: isoNow(),
		sol: null,
		slot: null,
		accountOwner: null,
		holdings: [],
		nonZeroCount: null,
		holdingsTruncated: false,
		tokenAccountCount: null,
		emptyAccounts: [],
		emptyCount: 0,
		emptyTruncated: false,
		recoverableLamports: 0,
		signatures: [],
		historyNote: "History UNKNOWN.",
		programTrace: "unknown",
		recommendations: [],
		sources: []
	};
}
async function loadWallet(address) {
	const checkedAt = isoNow();
	const sources = [];
	let sol = null;
	let slot = null;
	let accountOwner = null;
	try {
		const [bal, info] = await Promise.all([getBalance(address), getAccountInfo(address, "jsonParsed").catch(() => null)]);
		sol = bal.lamports / 1e9;
		slot = bal.slot;
		accountOwner = info?.value?.owner ?? (info?.value === null ? null : null);
		sources.push({
			name: "SOL balance",
			status: "ok",
			detail: bal.endpoint
		});
	} catch (err) {
		sources.push({
			name: "SOL balance",
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	const programs = [{
		id: TOKEN_PROGRAM,
		program: "spl-token"
	}, {
		id: TOKEN_2022,
		program: "token-2022"
	}];
	const parsedAccounts = [];
	let counted = 0;
	let anyFail = false;
	let holdingsFailed = false;
	for (const program of programs) try {
		const { result, endpoint } = await rpc("getTokenAccountsByOwner", [
			address,
			{ programId: program.id },
			{
				encoding: "base64",
				dataSlice: {
					offset: 0,
					length: 72
				}
			}
		], 18e3);
		sources.push({
			name: `${program.program} accounts`,
			status: "ok",
			detail: `${result.value.length} via ${new URL(endpoint).host}`
		});
		counted += result.value.length;
		for (const row of result.value) {
			const raw = Buffer.from(row.account.data[0] ?? "", "base64");
			if (raw.length < 72) continue;
			parsedAccounts.push({
				pubkey: row.pubkey,
				lamports: row.account.lamports,
				mint: encode32(raw.subarray(0, 32)),
				amount: raw.readBigUInt64LE(64),
				program: program.program,
				programId: program.id
			});
		}
	} catch (err) {
		holdingsFailed = true;
		anyFail = true;
		sources.push({
			name: `${program.program} accounts`,
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	const tokenAccountCount = anyFail ? null : counted;
	const empties = parsedAccounts.filter((row) => row.amount === 0n && row.lamports > 0);
	const recoverableLamports = empties.reduce((sum, row) => sum + row.lamports, 0);
	const emptyAccounts = [...empties].sort((a, b) => b.lamports - a.lamports).slice(0, 40).map((row) => ({
		pubkey: row.pubkey,
		lamports: row.lamports,
		programId: row.programId,
		program: row.program,
		mint: row.mint
	}));
	const nonZero = parsedAccounts.filter((row) => row.amount > 0n);
	const top = [...nonZero].sort((a, b) => a.amount > b.amount ? -1 : 1).slice(0, 30);
	const mintIds = [...new Set(top.map((row) => row.mint))].slice(0, 30);
	const decimals = /* @__PURE__ */ new Map();
	const mintAuth = /* @__PURE__ */ new Map();
	const freezeAuth = /* @__PURE__ */ new Map();
	if (mintIds.length) try {
		(await getMultipleAccounts(mintIds, "jsonParsed")).value.forEach((account, index) => {
			const mint = mintIds[index];
			if (!mint || !account || Array.isArray(account.data)) return;
			const info = account.data.parsed?.info;
			if (!info || account.data.parsed?.type !== "mint") return;
			const d = num(info.decimals);
			if (d != null) decimals.set(mint, d);
			mintAuth.set(mint, info.mintAuthority === void 0 ? void 0 : info.mintAuthority);
			freezeAuth.set(mint, info.freezeAuthority === void 0 ? void 0 : info.freezeAuthority);
		});
		sources.push({
			name: "Top mint authorities",
			status: "ok",
			detail: `${mintIds.length} mints`
		});
	} catch (err) {
		sources.push({
			name: "Top mint authorities",
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	const holdings = top.map((row) => {
		const d = decimals.get(row.mint) ?? null;
		return {
			mint: row.mint,
			raw: row.amount.toString(),
			decimals: d,
			uiAmount: d == null ? null : formatUnits(row.amount, d),
			program: row.program,
			mintAuthority: mintAuth.has(row.mint) ? mintAuth.get(row.mint) : void 0,
			freezeAuthority: freezeAuth.has(row.mint) ? freezeAuth.get(row.mint) : void 0,
			recognized: Boolean(RECOGNIZED_MINTS[row.mint])
		};
	});
	let signatures = [];
	let historyNote = "Signature history UNKNOWN.";
	try {
		const sigs = await getSignatures(address, 20);
		signatures = mapSigs(sigs.rows);
		historyNote = sigs.rows.length < 20 ? `Fetched ${sigs.rows.length} signatures (short page). Wallet age is still not proven; RPC nodes do not guarantee full history.` : "Latest 20 signatures only. Wallet age, funding source, and full counterparties are UNKNOWN.";
		sources.push({
			name: "Recent signatures",
			status: "ok"
		});
	} catch (err) {
		sources.push({
			name: "Recent signatures",
			status: "unavailable",
			detail: err instanceof Error ? err.message : "failed"
		});
	}
	const risky = holdings.filter((h) => !h.recognized && (h.mintAuthority || h.freezeAuthority));
	const recommendations = [];
	if (risky.length) recommendations.push({
		id: "risky-holdings",
		title: "Review tokens with active authorities",
		detail: `${risky.length} of the top holdings still have a mint or freeze authority and are not on the recognized-asset list. Open each mint in the token scanner before trusting it.`,
		tone: "watch"
	});
	if (empties.length) recommendations.push({
		id: "empty-accounts",
		title: "Review unused token accounts",
		detail: `${empties.length} empty account(s) hold about ${(recoverableLamports / 1e9).toFixed(4)} SOL of rent. Closing them is optional, previewed first, and requires your signature. SOLSCAN cannot close them for you.`,
		tone: "info"
	});
	if (DENYLIST_WALLETS.includes(address)) recommendations.push({
		id: "denylist",
		title: "Address matches the embedded denylist",
		detail: "This exact address is on SOLSCAN's sourced wallet denylist.",
		tone: "watch"
	});
	recommendations.push({
		id: "programs-unknown",
		title: "Program interaction trace is limited",
		detail: "Inner instructions and suspicious program exposure were not decoded in this pass. That status is UNKNOWN, not a clear record.",
		tone: "info"
	});
	if (!risky.length && sol != null && !holdingsFailed) recommendations.push({
		id: "no-critical-in-sample",
		title: "No critical authority in the sampled holdings",
		detail: "Only the largest 30 non-zero accounts were authority-checked. The rest of the wallet was not individually scored.",
		tone: "good"
	});
	const ok = sol != null || parsedAccounts.length > 0;
	return {
		address,
		ok,
		error: ok ? void 0 : "RPC did not return a balance or token accounts.",
		checkedAt,
		sol,
		slot,
		accountOwner,
		holdings,
		nonZeroCount: holdingsFailed ? null : nonZero.length,
		holdingsTruncated: nonZero.length > holdings.length,
		tokenAccountCount,
		emptyAccounts,
		emptyCount: empties.length,
		emptyTruncated: empties.length > emptyAccounts.length,
		recoverableLamports,
		signatures,
		historyNote,
		programTrace: "unknown",
		recommendations,
		sources
	};
}
async function fetchRadar() {
	return cached("radar", 5e4, async () => {
		const checkedAt = isoNow();
		const items = [];
		const errors = [];
		for (const [url, feed] of [["https://api.dexscreener.com/token-profiles/latest/v1", "profile"], ["https://api.dexscreener.com/token-boosts/latest/v1", "boost"]]) try {
			const res = await fetch(url, { signal: AbortSignal.timeout(8e3) });
			if (!res.ok) {
				errors.push(`${feed} HTTP ${res.status}`);
				continue;
			}
			const json = await res.json();
			if (!Array.isArray(json)) {
				errors.push(`${feed} returned an unexpected shape`);
				continue;
			}
			for (const row of json) {
				if (row.chainId !== "solana" || !row.tokenAddress) continue;
				items.push({
					address: row.tokenAddress,
					url: row.url ?? `https://dexscreener.com/solana/${row.tokenAddress}`,
					icon: row.icon && isHttpsPublic(row.icon) ? row.icon : null,
					description: row.description?.slice(0, 160) ?? null,
					feed
				});
			}
		} catch (err) {
			errors.push(`${feed}: ${err instanceof Error ? err.message : "failed"}`);
		}
		const seen = /* @__PURE__ */ new Set();
		const unique = items.filter((item) => {
			const id = `${item.feed}:${item.address}`;
			if (seen.has(id)) return false;
			seen.add(id);
			return true;
		});
		return {
			ok: unique.length > 0 || errors.length === 0,
			error: errors.join(" · ") || void 0,
			checkedAt,
			items: unique.slice(0, 40),
			note: "Feeds are DexScreener's latest Solana profiles and boosts, cached briefly and shared. They are not a complete new-mint firehose, whale tape, or confirmed high-risk list. A SOLSCAN score requires a scan."
		};
	});
}
async function fetchHealth() {
	return cached("health", 2e4, async () => {
		const report = {
			checkedAt: isoNow(),
			rpc: {
				ok: false,
				slot: null,
				endpoint: null
			},
			dexscreener: { ok: false },
			rugcheck: { ok: false }
		};
		try {
			const { result, endpoint } = await rpc("getSlot", []);
			report.rpc = {
				ok: true,
				slot: result,
				endpoint: new URL(endpoint).host
			};
		} catch (err) {
			report.rpc = {
				ok: false,
				slot: null,
				endpoint: null,
				error: err instanceof Error ? err.message : "failed"
			};
		}
		try {
			const res = await fetch("https://api.dexscreener.com/token-profiles/latest/v1", { signal: AbortSignal.timeout(6e3) });
			report.dexscreener = {
				ok: res.ok,
				error: res.ok ? void 0 : `HTTP ${res.status}`
			};
		} catch (err) {
			report.dexscreener = {
				ok: false,
				error: err instanceof Error ? err.message : "failed"
			};
		}
		try {
			const res = await fetch("https://api.rugcheck.xyz/v1/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/report/summary", { signal: AbortSignal.timeout(6e3) });
			report.rugcheck = {
				ok: res.ok,
				error: res.ok ? void 0 : `HTTP ${res.status}`
			};
		} catch (err) {
			report.rugcheck = {
				ok: false,
				error: err instanceof Error ? err.message : "failed"
			};
		}
		return report;
	});
}
var CLOSE = 9;
async function prepareCleanup(owner, accounts) {
	const ownerKey = pubkeyOf(owner);
	const base = {
		ok: false,
		owner,
		accounts: [],
		rejected: [],
		recoverableLamports: 0,
		serviceFeeLamports: 0,
		networkFeeLamports: NETWORK_FEE_LAMPORTS,
		netLamports: 0,
		feeWallet: null,
		blockhash: null,
		lastValidBlockHeight: null,
		simulation: null
	};
	if (!ownerKey) return {
		...base,
		error: "Invalid owner address."
	};
	const unique = [...new Set(accounts)].slice(0, 12);
	if (!unique.length) return {
		...base,
		error: "Select at least one account."
	};
	try {
		const multi = await getMultipleAccounts(unique, "base64");
		const accepted = [];
		const rejected = [];
		multi.value.forEach((account, index) => {
			const pubkey = unique[index];
			if (!account || !Array.isArray(account.data)) {
				rejected.push({
					pubkey,
					reason: "Account not found."
				});
				return;
			}
			if (account.owner !== "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" && account.owner !== "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") {
				rejected.push({
					pubkey,
					reason: "Not a token account."
				});
				return;
			}
			const raw = Buffer.from(account.data[0] ?? "", "base64");
			if (raw.length < 72) {
				rejected.push({
					pubkey,
					reason: "Account data is shorter than a token account."
				});
				return;
			}
			const wallet = encode32(raw.subarray(32, 64));
			const amount = raw.readBigUInt64LE(64);
			if (wallet !== ownerKey.toBase58()) {
				rejected.push({
					pubkey,
					reason: "You are not the token-account owner."
				});
				return;
			}
			if (amount !== 0n) {
				rejected.push({
					pubkey,
					reason: "Balance is not zero. It will not be closed."
				});
				return;
			}
			if (account.lamports <= 0) {
				rejected.push({
					pubkey,
					reason: "No rent to recover."
				});
				return;
			}
			accepted.push({
				pubkey,
				programId: account.owner,
				lamports: account.lamports,
				mint: encode32(raw.subarray(0, 32))
			});
		});
		if (!accepted.length) return {
			...base,
			rejected,
			error: "No eligible empty accounts in this selection."
		};
		const { result } = await rpc("getLatestBlockhash", [{ commitment: "confirmed" }]);
		const serialized = buildCloseTx(ownerKey, accepted, result.value.blockhash).serialize({
			requireAllSignatures: false,
			verifySignatures: false
		}).toString("base64");
		const sim = await rpc("simulateTransaction", [serialized, {
			encoding: "base64",
			sigVerify: false,
			replaceRecentBlockhash: true,
			commitment: "processed"
		}]);
		const recoverable = accepted.reduce((sum, row) => sum + row.lamports, 0);
		const simOk = sim.result.value.err == null;
		return {
			ok: simOk,
			error: simOk ? void 0 : "Simulation failed. Nothing was submitted.",
			owner: ownerKey.toBase58(),
			accounts: accepted,
			rejected,
			recoverableLamports: recoverable,
			serviceFeeLamports: 0,
			networkFeeLamports: NETWORK_FEE_LAMPORTS,
			netLamports: recoverable - NETWORK_FEE_LAMPORTS,
			feeWallet: null,
			blockhash: result.value.blockhash,
			lastValidBlockHeight: result.value.lastValidBlockHeight,
			simulation: {
				ok: simOk,
				err: sim.result.value.err ? JSON.stringify(sim.result.value.err) : null,
				logs: (sim.result.value.logs ?? []).slice(-8)
			}
		};
	} catch (err) {
		return {
			...base,
			error: err instanceof Error ? err.message : "Preview failed"
		};
	}
}
function buildCloseTx(owner, accounts, blockhash) {
	const tx = new Transaction();
	tx.feePayer = owner;
	tx.recentBlockhash = blockhash;
	for (const account of accounts) tx.add(new TransactionInstruction({
		programId: new PublicKey(account.programId),
		keys: [
			{
				pubkey: new PublicKey(account.pubkey),
				isSigner: false,
				isWritable: true
			},
			{
				pubkey: owner,
				isSigner: false,
				isWritable: true
			},
			{
				pubkey: owner,
				isSigner: true,
				isWritable: false
			}
		],
		data: Buffer.from([CLOSE])
	}));
	return tx;
}
async function submitCleanup(txBase64) {
	let tx;
	try {
		tx = Transaction.from(Buffer.from(txBase64, "base64"));
	} catch {
		return {
			ok: false,
			error: "Transaction could not be decoded."
		};
	}
	if (!tx.feePayer) return {
		ok: false,
		error: "Missing fee payer."
	};
	if (tx.instructions.length === 0 || tx.instructions.length > 12) return {
		ok: false,
		error: "Unexpected instruction count."
	};
	const payer = tx.feePayer.toBase58();
	for (const ix of tx.instructions) {
		const program = ix.programId.toBase58();
		if (program !== "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" && program !== "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb") return {
			ok: false,
			error: "Blocked: instruction is not a token close."
		};
		if (ix.data.length !== 1 || ix.data[0] !== CLOSE) return {
			ok: false,
			error: "Blocked: only CloseAccount is allowed."
		};
		if (ix.keys.length < 3) return {
			ok: false,
			error: "Blocked: close accounts are incomplete."
		};
		const dest = ix.keys[1]?.pubkey.toBase58();
		const authority = ix.keys[2]?.pubkey.toBase58();
		if (dest !== payer || authority !== payer) return {
			ok: false,
			error: "Blocked: rent must return to the signing wallet. No platform fee is attached."
		};
	}
	try {
		const { result: signature } = await rpc("sendTransaction", [txBase64, {
			encoding: "base64",
			skipPreflight: false,
			preflightCommitment: "confirmed"
		}]);
		const started = Date.now();
		let confirmation = "processed";
		while (Date.now() - started < 25e3) {
			const row = (await rpc("getSignatureStatuses", [[signature], { searchTransactionHistory: true }])).result.value[0];
			if (row?.err) return {
				ok: false,
				signature,
				error: `Chain rejected the transaction: ${JSON.stringify(row.err)}`
			};
			if (row?.confirmationStatus === "confirmed" || row?.confirmationStatus === "finalized") {
				confirmation = row.confirmationStatus;
				return {
					ok: true,
					signature,
					confirmation
				};
			}
			await new Promise((resolve) => setTimeout(resolve, 1200));
		}
		return {
			ok: false,
			signature,
			error: "Not confirmed before the wait ended. Check the explorer before retrying."
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : "Submit failed"
		};
	}
}
export { fetchCreator, fetchHealth, fetchMintActivity, fetchMintCore, fetchMintIntel, fetchMintMarket, fetchRadar, fetchWallet, prepareCleanup, resolveInput, submitCleanup };
