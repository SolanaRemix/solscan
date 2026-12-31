/** Turn a metadata image into an https URL. Rejects credentials and non-https schemes. */
export function resolveMediaUrl(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return null;
  let https: string | null = null;
  if (raw.startsWith("ipfs://")) {
    const path = raw.slice("ipfs://".length).replace(/^ipfs\//, "");
    if (!path || path.includes("..") || path.includes(" ")) return null;
    https = `https://ipfs.io/ipfs/${path}`;
  } else if (raw.startsWith("ar://")) {
    const id = raw.slice("ar://".length);
    if (!/^[A-Za-z0-9_-]{32,}$/.test(id)) return null;
    https = `https://arweave.net/${id}`;
  } else if (raw.startsWith("https://")) {
    https = raw;
  } else {
    return null;
  }
  try {
    const url = new URL(https);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}
