import { z } from "zod";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { TokenUsage } from "@/shared/ports";

export const tokenUsageSchema = z.object({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  cachedReadTokens: z.number().int().nonnegative().optional(),
  cachedWriteTokens: z.number().int().nonnegative().optional(),
  thoughtTokens: z.number().int().nonnegative().optional(),
  totalTokens: z.number().int().nonnegative(),
});

export const executionLimitsSchema = z.object({
  maxTokens: z.number().int().positive().optional(),
  maxCostUsd: z.number().positive().optional(),
  maxIterations: z.number().int().positive(),
  maxActiveMilliseconds: z.number().int().positive(),
});

export type ExecutionLimitsInput = z.infer<typeof executionLimitsSchema>;

export function parseTokenUsageInput(raw: unknown): Result<TokenUsage> {
  const parsed = tokenUsageSchema.safeParse(raw);

  if (!parsed.success) {
    return failure(
      createAppError(
        "INVALID_USAGE_PAYLOAD",
        "Os dados de consumo informados pelo provedor são inválidos.",
        "Consulte o log técnico e tente executar novamente.",
      ),
    );
  }

  return ok(parsed.data);
}
