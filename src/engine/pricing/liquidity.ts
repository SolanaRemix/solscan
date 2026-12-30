export type ExitLabel = "NO LIQUIDITY FIGURE" | "THIN EXIT" | "SIZE VS POOL" | "REPORTED DEPTH" | "NOT A POOL";

export type ExitRead = {
  label: ExitLabel;
  liquidityUsd: number | null;
  positionUsd: number | null;
  detail: string;
};

export function readExit(input: { kind: "native" | "token" | "nft"; valueUsd: number | null; liquidityUsd: number | null }): ExitRead {
  if (input.kind === "nft") {
    return {
      label: "NOT A POOL",
      liquidityUsd: input.liquidityUsd,
      positionUsd: input.valueUsd,
      detail: "A collectible quote is not pool depth and is not counted as cash.",
    };
  }
  if (input.kind === "native") {
    return {
      label: "NOT A POOL",
      liquidityUsd: null,
      positionUsd: input.valueUsd,
      detail: "Native SOL is not one DEX pool. No lock or burn is claimed.",
    };
  }
  const liquidity = input.liquidityUsd;
  if (liquidity == null || !Number.isFinite(liquidity)) {
    return {
      label: "NO LIQUIDITY FIGURE",
      liquidityUsd: null,
      positionUsd: input.valueUsd,
      detail: "Jupiter did not return aggregated liquidity. Missing depth is not a lock, a burn, or a safe market.",
    };
  }
  const position = input.valueUsd;
  if (liquidity < 1_000) {
    return {
      label: "THIN EXIT",
      liquidityUsd: liquidity,
      positionUsd: position,
      detail: "Reported aggregated liquidity is under $1,000. That figure is an estimate, not an executable quote, and it was not proven locked.",
    };
  }
  if (position != null && position > 50 && position > liquidity * 0.05) {
    return {
      label: "SIZE VS POOL",
      liquidityUsd: liquidity,
      positionUsd: position,
      detail: "This holding is large next to the reported liquidity. Pool ownership was not verified, so the depth may be withdrawable.",
    };
  }
  return {
    label: "REPORTED DEPTH",
    liquidityUsd: liquidity,
    positionUsd: position,
    detail: "Jupiter reported aggregated liquidity. This scan did not prove that liquidity is locked or burned.",
  };
}
