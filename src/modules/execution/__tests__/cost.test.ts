import { describe, expect, it } from "vitest";
import { calculateExecutionCostUsd, parseTokenUsage } from "../domain/cost";

describe("Execution cost calculation (RF12)", () => {
  it("validates provider token usage with Zod and rejects malformed payloads", () => {
    const valid = parseTokenUsage({
      inputTokens: 1000,
      outputTokens: 500,
      totalTokens: 1500,
    });
    expect(valid.ok).toBe(true);

    const invalid = parseTokenUsage({
      inputTokens: -10,
      outputTokens: 500,
      totalTokens: 490,
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.error.code).toBe("INVALID_USAGE_PAYLOAD");
    }
  });

  it("calculates USD cost accurately including cached and thought tokens", () => {
    const cost = calculateExecutionCostUsd(
      {
        inputTokens: 500_000,
        outputTokens: 200_000,
        cachedReadTokens: 100_000,
        thoughtTokens: 50_000,
        totalTokens: 850_000,
      },
      {
        inputPerMillionUsd: 1.0,
        outputPerMillionUsd: 4.0,
        cachedReadPerMillionUsd: 0.25,
        thoughtPerMillionUsd: 4.0,
      },
    );

    expect(cost).toBe(1.525);
  });
});
