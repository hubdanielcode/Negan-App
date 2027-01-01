import { describe, expect, it } from "vitest";
import { checkExecutionLimits, type ExecutionLimits } from "../domain/limits";

const baseLimits: ExecutionLimits = {
  maxTokens: 10_000,
  maxCostUsd: 0.5,
  maxIterations: 10,
  maxActiveMilliseconds: 60_000,
};

describe("Execution limits (RF12, RF13, RN03)", () => {
  it("allows execution while all metrics are strictly below limits", () => {
    const result = checkExecutionLimits(baseLimits, {
      tokens: 9_999,
      costUsd: 0.49,
      iterations: 9,
      activeMilliseconds: 59_999,
    });

    expect(result).toEqual({ exceeded: false });
  });

  it("stops on iteration or active-time limit even when provider reports null usage (RF13)", () => {
    expect(
      checkExecutionLimits(baseLimits, {
        tokens: null,
        costUsd: null,
        iterations: 10,
        activeMilliseconds: 5_000,
      }),
    ).toEqual({ exceeded: true, reason: "ITERATION_LIMIT" });

    expect(
      checkExecutionLimits(baseLimits, {
        tokens: null,
        costUsd: null,
        iterations: 2,
        activeMilliseconds: 60_000,
      }),
    ).toEqual({ exceeded: true, reason: "TIME_LIMIT" });
  });

  it("stops when token or cost limit is reached (RF12)", () => {
    expect(
      checkExecutionLimits(baseLimits, {
        tokens: 10_000,
        costUsd: 0.1,
        iterations: 3,
        activeMilliseconds: 1_000,
      }),
    ).toEqual({ exceeded: true, reason: "TOKEN_LIMIT" });

    expect(
      checkExecutionLimits(baseLimits, {
        tokens: 2_000,
        costUsd: 0.5,
        iterations: 3,
        activeMilliseconds: 1_000,
      }),
    ).toEqual({ exceeded: true, reason: "COST_LIMIT" });
  });
});
