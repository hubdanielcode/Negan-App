import { z } from "zod";

/* - Schemas e Tipos de Limite - */

export const executionLimitsSchema = z.object({
  maxTokens: z.number().int().positive().optional(),
  maxCostUsd: z.number().positive().optional(),
  maxIterations: z.number().int().positive(),
  maxActiveMilliseconds: z.number().int().positive(),
});

export type ExecutionLimits = z.infer<typeof executionLimitsSchema>;

export interface ExecutionConsumption {
  readonly tokens: number | null;
  readonly costUsd: number | null;
  readonly iterations: number;
  readonly activeMilliseconds: number;
}

export type LimitViolationReason =
  | "TOKEN_LIMIT"
  | "COST_LIMIT"
  | "ITERATION_LIMIT"
  | "TIME_LIMIT";

export type LimitCheckResult =
  | { readonly exceeded: false }
  | { readonly exceeded: true; readonly reason: LimitViolationReason };

/* - Avaliação de Limites - */

// Verifica limites (RF12, RF13, RN03); iterações e tempo ativo valem mesmo sem contagem de tokens.

export function checkExecutionLimits(
  limits: ExecutionLimits,
  consumption: ExecutionConsumption,
): LimitCheckResult {
  if (consumption.iterations >= limits.maxIterations) {
    return { exceeded: true, reason: "ITERATION_LIMIT" };
  }

  if (consumption.activeMilliseconds >= limits.maxActiveMilliseconds) {
    return { exceeded: true, reason: "TIME_LIMIT" };
  }

  if (
    limits.maxTokens !== undefined &&
    consumption.tokens !== null &&
    consumption.tokens >= limits.maxTokens
  ) {
    return { exceeded: true, reason: "TOKEN_LIMIT" };
  }

  if (
    limits.maxCostUsd !== undefined &&
    consumption.costUsd !== null &&
    consumption.costUsd >= limits.maxCostUsd
  ) {
    return { exceeded: true, reason: "COST_LIMIT" };
  }

  return { exceeded: false };
}
