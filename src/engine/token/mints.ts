import { RECOGNIZED_MINTS, TOKEN_2022, TOKEN_PROGRAM } from "../../lib/solana/known.ts";
import { rpc } from "../../lib/solana/rpc.server.ts";
import type { ChainMint } from "../types.ts";

type ParsedMint = {
  decimals?: number;
  supply?: string | number;
  mintAuthority?: string | null;
  freezeAuthority?: string | null;
  extensions?: { extension?: string; state?: Record<string, unknown> }[];
};

/** One-byte mint decimals (offset 44). Used only to rank balances, not as a security result. */
export async function readDecimals(mints: string[]): Promise<Map<string, number | null>> {
  const out = new Map<string, number | null>();
  for (let i = 0; i < mints.length; i += 100) {
    const batch = mints.slice(i, i + 100);
    try {
      const { result } = await rpc<{ value: ({ data?: [string, string] } | null)[] }>(
        "getMultipleAccounts",
        [batch, { encoding: "base64", commitment: "finalized", dataSlice: { offset: 44, length: 1 } }],
        18_000,
      );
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

export async function readMints(mints: string[]): Promise<Map<string, ChainMint>> {
  const out = new Map<string, ChainMint>();
  for (let i = 0; i < mints.length; i += 100) {
    const batch = mints.slice(i, i + 100);
    try {
      const { result, endpoint } = await rpc<{ context?: { slot?: number }; value: ({ owner: string; data: { parsed?: { type?: string; info?: ParsedMint } } } | null)[] }>(
        "getMultipleAccounts",
        [batch, { encoding: "jsonParsed", commitment: "finalized" }],
        18_000,
      );
      const slot = result.context?.slot ?? null;
      result.value.forEach((account, index) => {
        const mint = batch[index];
        if (!mint) return;
        out.set(mint, parseMint(mint, account, slot, endpoint));
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Mint batch failed";
      for (const mint of batch) {
        if (!out.has(mint)) out.set(mint, unread(mint, message));
      }
    }
  }
  return out;
}

function parseMint(
  mint: string,
  account: { owner: string; data: { parsed?: { type?: string; info?: ParsedMint } } } | null,
  slot: number | null,
  endpoint: string,
): ChainMint {
  if (!account) return unread(mint, "No mint account at this address.");
  const programId = account.owner;
  const program = programId === TOKEN_PROGRAM ? "spl-token" : programId === TOKEN_2022 ? "token-2022" : "unknown";
  const info = account.data?.parsed?.type === "mint" ? account.data.parsed.info : undefined;
  if (!info) return { ...unread(mint, "Account is not a token mint."), program, programId, slot, source: host(endpoint) };
  const decimals = typeof info.decimals === "number" ? info.decimals : null;
  const supplyRaw = info.supply == null ? null : String(info.supply);
  return {
    ok: true,
    program,
    programId,
    decimals,
    supplyRaw,
    supplyUi: supplyRaw != null && decimals != null ? safeUnits(supplyRaw, decimals) : null,
    mintAuthority: info.mintAuthority === undefined ? undefined : info.mintAuthority,
    freezeAuthority: info.freezeAuthority === undefined ? undefined : info.freezeAuthority,
    extensions: extensions(info.extensions),
    slot,
    source: `${host(endpoint)} getMultipleAccounts finalized`,
  };
}

function extensions(raw: ParsedMint["extensions"]) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const name = item.extension ?? "unknown";
    const state = item.state ?? {};
    if (name === "permanentDelegate") return { name, summary: `Permanent delegate ${String(state.delegate ?? "set")}`, concern: "high" as const };
    if (name === "transferFeeConfig") {
      const newer = (state.newerTransferFee ?? {}) as { transferFeeBasisPoints?: number };
      const bps = Number(newer.transferFeeBasisPoints ?? 0);
      return { name, summary: `Transfer fee ${bps} bps`, concern: bps >= 500 ? ("high" as const) : bps > 0 ? ("watch" as const) : ("none" as const) };
    }
    if (name === "nonTransferable") return { name, summary: "Non-transferable", concern: "high" as const };
    if (name === "defaultAccountState") {
      const frozen = String(state.state ?? "") === "frozen";
      return { name, summary: `Default account state ${String(state.state ?? "unknown")}`, concern: frozen ? ("high" as const) : ("watch" as const) };
    }
    if (name === "transferHook") return { name, summary: "Transfer hook program is attached", concern: "watch" as const };
    if (name === "pausable") return { name, summary: "Pausable extension present", concern: "watch" as const };
    return { name, summary: `${name} present`, concern: "none" as const };
  });
}

function unread(mint: string, error: string): ChainMint {
  return {
    ok: false,
    error,
    program: "unknown",
    programId: null,
    decimals: null,
    supplyRaw: null,
    supplyUi: null,
    mintAuthority: undefined,
    freezeAuthority: undefined,
    extensions: [],
    slot: null,
    source: "Solana RPC",
  };
}

function host(endpoint: string) {
  try {
    return new URL(endpoint).host;
  } catch {
    return endpoint;
  }
}

export function formatUnits(raw: bigint, decimals: number) {
  const base = 10n ** BigInt(decimals);
  const whole = raw / base;
  const frac = raw % base;
  if (frac === 0n) return whole.toString();
  const digits = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${whole}.${digits}`;
}

function safeUnits(raw: string, decimals: number) {
  try {
    return formatUnits(BigInt(raw), decimals);
  } catch {
    return null;
  }
}

export function isRecognized(mint: string) {
  return Boolean(RECOGNIZED_MINTS[mint]);
}
