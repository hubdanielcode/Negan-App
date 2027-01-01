import { ok, type Result } from "@/shared/errors";
import { calculateExecutionCostUsd, type ModelPricing } from "../domain/cost";
import {
  checkExecutionLimits,
  type ExecutionLimits,
  type LimitCheckResult,
} from "../domain/limits";
import { parseTokenUsageInput } from "../presentation/execution-schemas";

/* - Tipos do Caso de Uso - */

export interface EvaluateExecutionUsageInput {
  readonly rawUsage: unknown | null;
  readonly pricing: ModelPricing;
  readonly limits: ExecutionLimits;
  readonly iterations: number;
  readonly activeMilliseconds: number;
}

export interface ExecutionUsageEvaluation {
  readonly costUsd: number | null;
  readonly totalTokens: number | null;
  readonly limitCheck: LimitCheckResult;
}

/* - Caso de Uso - */

// Avalia consumo do provedor, calcula custo em USD e confere limites da execução (RF12, RF13).

export function evaluateExecutionUsage(
  input: EvaluateExecutionUsageInput,
): Result<ExecutionUsageEvaluation> {
  if (input.rawUsage === null || input.rawUsage === undefined) {
    return ok({
      costUsd: null,
      totalTokens: null,
      limitCheck: checkExecutionLimits(input.limits, {
        tokens: null,
        costUsd: null,
        iterations: input.iterations,
        activeMilliseconds: input.activeMilliseconds,
      }),
    });
  }

  const parsedUsage = parseTokenUsageInput(input.rawUsage);

  if (!parsedUsage.ok) {
    return parsedUsage;
  }

  const costUsd = calculateExecutionCostUsd(parsedUsage.value, input.pricing);

  const limitCheck = checkExecutionLimits(input.limits, {
    tokens: parsedUsage.value.totalTokens,
    costUsd,
    iterations: input.iterations,
    activeMilliseconds: input.activeMilliseconds,
  });

  return ok({
    costUsd,
    totalTokens: parsedUsage.value.totalTokens,
    limitCheck,
  });
}
