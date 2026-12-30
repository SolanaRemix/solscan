import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const engine = () => import("./engine.server");

const Query = z.object({ q: z.string().min(1).max(200) });
const Mint = z.object({ mint: z.string().min(32).max(50) });
const Address = z.object({ address: z.string().min(32).max(50) });
const Cleanup = z.object({
  owner: z.string().min(32).max(50),
  accounts: z.array(z.string().min(32).max(50)).min(1).max(12),
});
const Signed = z.object({ tx: z.string().min(20).max(20_000) });
const Portfolio = z.object({ address: z.string().min(32).max(50) });
const Inspect = z.object({
  mint: z.string().min(32).max(50),
});

export const resolveInput = createServerFn({ method: "POST" })
  .validator(Query)
  .handler(async ({ data }) => (await engine()).resolveInput(data.q));

export const fetchMintCore = createServerFn({ method: "POST" })
  .validator(Mint)
  .handler(async ({ data }) => (await engine()).fetchMintCore(data.mint));

export const fetchMintIntel = createServerFn({ method: "POST" })
  .validator(Mint)
  .handler(async ({ data }) => (await engine()).fetchMintIntel(data.mint));

export const fetchMintMarket = createServerFn({ method: "POST" })
  .validator(Mint)
  .handler(async ({ data }) => (await engine()).fetchMintMarket(data.mint));

export const fetchMintActivity = createServerFn({ method: "POST" })
  .validator(Mint)
  .handler(async ({ data }) => (await engine()).fetchMintActivity(data.mint));

export const fetchCreator = createServerFn({ method: "POST" })
  .validator(Address)
  .handler(async ({ data }) => (await engine()).fetchCreator(data.address));

export const fetchWallet = createServerFn({ method: "POST" })
  .validator(Address)
  .handler(async ({ data }) => (await engine()).fetchWallet(data.address));

export const fetchRadar = createServerFn({ method: "GET" }).handler(async () => (await engine()).fetchRadar());

export const fetchHealth = createServerFn({ method: "GET" }).handler(async () => (await engine()).fetchHealth());

export const prepareCleanup = createServerFn({ method: "POST" })
  .validator(Cleanup)
  .handler(async ({ data }) => (await engine()).prepareCleanup(data.owner, data.accounts));

export const submitCleanup = createServerFn({ method: "POST" })
  .validator(Signed)
  .handler(async ({ data }) => (await engine()).submitCleanup(data.tx));

const portfolio = () => import("../../engine/portfolio/scan.ts");

export const scanPortfolio = createServerFn({ method: "POST" })
  .validator(Portfolio)
  .handler(async ({ data }) => (await portfolio()).scanPortfolio(data.address));

export const previewPortfolio = createServerFn({ method: "POST" })
  .validator(Portfolio)
  .handler(async ({ data }) => (await portfolio()).previewPortfolio(data.address));

export const fetchTicker = createServerFn({ method: "GET" }).handler(async () => {
  const { readTicker } = await import("../../engine/pricing/ticker.ts");
  return readTicker();
});

export const inspectMint = createServerFn({ method: "POST" })
  .validator(Inspect)
  .handler(async ({ data }) => (await portfolio()).inspectMint(data.mint));
