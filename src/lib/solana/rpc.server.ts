const DEFAULT_ENDPOINTS = ["https://api.mainnet-beta.solana.com", "https://solana-rpc.publicnode.com"];

const cache = new Map<string, { at: number; data: unknown }>();
const inflight = new Map<string, Promise<{ result: unknown; endpoint: string }>>();

function endpoints() {
  const configured = [process.env.SOLANA_RPC_URL, process.env.SOLANA_RPC_FALLBACK]
    .map((value) => value?.trim() ?? "")
    .filter((value) => value.startsWith("https://"));
  return [...new Set([...configured, ...DEFAULT_ENDPOINTS])];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function evictCache() {
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (now - entry.at > 5 * 60_000) cache.delete(key);
  }
  while (cache.size > 180) {
    let oldestKey: string | null = null;
    let oldestAt = Infinity;
    for (const [key, entry] of cache) {
      if (entry.at < oldestAt) {
        oldestAt = entry.at;
        oldestKey = key;
      }
    }
    if (!oldestKey) break;
    cache.delete(oldestKey);
  }
}

export function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return Promise.resolve(hit.data as T);
  return fn().then((data) => {
    cache.set(key, { at: Date.now(), data });
    evictCache();
    return data;
  });
}

export async function rpc<T>(method: string, params: unknown[], timeoutMs = 12_000): Promise<{ result: T; endpoint: string }> {
  const key = `${method}:${JSON.stringify(params)}`;
  const pending = inflight.get(key);
  if (pending) return pending as Promise<{ result: T; endpoint: string }>;
  const request = rpcOnce<T>(method, params, timeoutMs).finally(() => {
    if (inflight.get(key) === request) inflight.delete(key);
  });
  inflight.set(key, request as Promise<{ result: unknown; endpoint: string }>);
  return request;
}

async function rpcOnce<T>(method: string, params: unknown[], timeoutMs: number): Promise<{ result: T; endpoint: string }> {
  const errors: string[] = [];
  for (const endpoint of endpoints()) {
    const host = safeHost(endpoint);
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (res.status === 429 || res.status >= 500) {
          errors.push(`${host}: HTTP ${res.status}`);
          await sleep(300 * 2 ** attempt);
          continue;
        }
        const json = (await res.json()) as { result?: T; error?: { message?: string } };
        if (json.error || !res.ok) {
          errors.push(`${host}: ${json.error?.message ?? `HTTP ${res.status}`}`);
          break;
        }
        return { result: json.result as T, endpoint };
      } catch (err) {
        const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
        errors.push(`${host}: ${err instanceof Error ? err.message : "failed"}`);
        if (timedOut || attempt === 1) break;
        await sleep(300);
      }
    }
  }
  throw new Error(errors.join(" | ") || "All Solana RPC endpoints failed");
}

function safeHost(endpoint: string) {
  try {
    return new URL(endpoint).host;
  } catch {
    return endpoint;
  }
}

export type AccountInfo = {
  lamports: number;
  owner: string;
  executable: boolean;
  data:
    | { program?: string; parsed?: { type?: string; info?: Record<string, unknown> }; space?: number }
    | [string, string];
};

export async function getAccountInfo(address: string, encoding: "jsonParsed" | "base64" = "jsonParsed") {
  const { result, endpoint } = await rpc<{ context?: { slot?: number }; value: (AccountInfo & { data: unknown }) | null }>(
    "getAccountInfo",
    [address, { encoding }],
  );
  return { slot: result.context?.slot ?? null, value: result.value, endpoint };
}

export async function getMultipleAccounts(addresses: string[], encoding: "jsonParsed" | "base64" = "jsonParsed") {
  if (!addresses.length) return { slot: null as number | null, value: [] as (AccountInfo | null)[], endpoint: null as string | null };
  const { result, endpoint } = await rpc<{ context?: { slot?: number }; value: (AccountInfo | null)[] }>(
    "getMultipleAccounts",
    [addresses, { encoding }],
  );
  return { slot: result.context?.slot ?? null, value: result.value, endpoint };
}

export async function getBalance(address: string) {
  const { result, endpoint } = await rpc<{ context?: { slot?: number }; value: number }>("getBalance", [address]);
  return { lamports: result.value, slot: result.context?.slot ?? null, endpoint };
}

export async function getSignatures(address: string, limit: number) {
  const { result, endpoint } = await rpc<
    { signature: string; slot: number; blockTime: number | null; err: unknown; memo: string | null }[]
  >("getSignaturesForAddress", [address, { limit }]);
  return { rows: result ?? [], endpoint };
}

export async function getTokenSupply(mint: string) {
  const { result, endpoint } = await rpc<{
    value: { amount: string; decimals: number; uiAmountString?: string };
  }>("getTokenSupply", [mint]);
  return { ...result.value, endpoint };
}

export function isoNow() {
  return new Date().toISOString();
}

export function isHttpsPublic(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
    return null;
  }
  if (host.includes(":")) return null;
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const priv =
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224;
    if (priv) return null;
  }
  return url;
}

