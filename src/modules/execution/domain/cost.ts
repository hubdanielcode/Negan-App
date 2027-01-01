import { z } from "zod";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { TokenUsage } from "@/shared/ports";

/* - Schemas e Tipos de Custo - */

export const tokenUsageSchema = z.object({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  cachedReadTokens: z.number().int().nonnegative().optional(),
  cachedWriteTokens: z.number().int().nonnegative().optional(),
  thoughtTokens: z.number().int().nonnegative().optional(),
  totalTokens: z.number().int().nonnegative(),
});

export interface ModelPricing {
  readonly inputPerMillionUsd: number;
  readonly outputPerMillionUsd: number;
  readonly cachedReadPerMillionUsd?: number;
  readonly cachedWritePerMillionUsd?: number;
  readonly thoughtPerMillionUsd?: number;
}

/* - Validação e Cálculo de Custo - */

// Valida os dados de consumo vindos do provedor antes de calcular custo.

export function parseTokenUsage(raw: unknown): Result<TokenUsage> {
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

// Calcula o custo da execução em USD a partir do uso de tokens informado pelo provedor (RF12).

export function calculateExecutionCostUsd(
  usage: TokenUsage,
  pricing: ModelPricing,
): number {
  const perMillion = 1_000_000;
  const inputCost = (usage.inputTokens / perMillion) * pricing.inputPerMillionUsd;
  const outputCost = (usage.outputTokens / perMillion) * pricing.outputPerMillionUsd;

  const cachedReadCost =
    ((usage.cachedReadTokens ?? 0) / perMillion) *
    (pricing.cachedReadPerMillionUsd ?? pricing.inputPerMillionUsd);

  const cachedWriteCost =
    ((usage.cachedWriteTokens ?? 0) / perMillion) *
    (pricing.cachedWritePerMillionUsd ?? pricing.inputPerMillionUsd);

  const thoughtCost =
    ((usage.thoughtTokens ?? 0) / perMillion) *
    (pricing.thoughtPerMillionUsd ?? pricing.outputPerMillionUsd);

  const total =
    inputCost + outputCost + cachedReadCost + cachedWriteCost + thoughtCost;

  if (!Number.isFinite(total) || total < 0) {
    return 0;
  }

  return Number(total.toFixed(6));
}
