// Cost accounting per agent-spec §8. Prices per million tokens.
// Cache reads ≈0.1×, cache writes ≈1.25× the input rate (5-min TTL).

export const MODELS = {
  conversation: "claude-opus-4-8",
  judge: "claude-sonnet-4-6",
} as const;

const RATES: Record<string, { in: number; out: number }> = {
  "claude-opus-4-8": { in: 5, out: 25 },
  "claude-sonnet-4-6": { in: 3, out: 15 },
};

export interface UsageLike {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

export function costUsd(model: string, usage: UsageLike): number {
  const rate = RATES[model];
  if (!rate) return 0;
  const m = 1_000_000;
  return (
    (usage.input_tokens / m) * rate.in +
    ((usage.cache_creation_input_tokens ?? 0) / m) * rate.in * 1.25 +
    ((usage.cache_read_input_tokens ?? 0) / m) * rate.in * 0.1 +
    (usage.output_tokens / m) * rate.out
  );
}

export const COST_HARD_STOP_USD = 15;

export class CostTracker {
  costUsd = 0;
  tokensIn = 0;
  tokensOut = 0;
  tokensCached = 0;

  add(model: string, usage: UsageLike): void {
    this.costUsd += costUsd(model, usage);
    this.tokensIn += usage.input_tokens + (usage.cache_creation_input_tokens ?? 0);
    this.tokensOut += usage.output_tokens;
    this.tokensCached += usage.cache_read_input_tokens ?? 0;
  }

  assertUnderHardStop(): void {
    if (this.costUsd >= COST_HARD_STOP_USD) {
      throw new CostHardStopError(this.costUsd);
    }
  }
}

export class CostHardStopError extends Error {
  constructor(public readonly spent: number) {
    super(
      `Run cost $${spent.toFixed(2)} reached the $${COST_HARD_STOP_USD} hard stop (agent-spec §8)`,
    );
    this.name = "CostHardStopError";
  }
}
