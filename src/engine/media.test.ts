import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveMediaUrl } from "./media.ts";

describe("resolveMediaUrl", () => {
  it("rewrites ipfs and arweave and rejects everything else", () => {
    assert.equal(resolveMediaUrl("ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"), "https://ipfs.io/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");
    assert.equal(resolveMediaUrl("ar://abcdefghijklmnopqrstuvwxyz0123456789_-ABC"), "https://arweave.net/abcdefghijklmnopqrstuvwxyz0123456789_-ABC");
    assert.equal(resolveMediaUrl("https://example.com/a.png"), "https://example.com/a.png");
    assert.equal(resolveMediaUrl("http://example.com/a.png"), null);
    assert.equal(resolveMediaUrl("https://user:pass@example.com/a.png"), null);
    assert.equal(resolveMediaUrl(null), null);
  });
});
