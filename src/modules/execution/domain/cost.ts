import { z } from "zod";
import { createAppError, err, ok, type Result } from "@/shared/errors";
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
  readonly inputPer1MUsd: number;
  readonly outputPer1MUsd: number;
  readonly cachedReadPer1MUsd?: number;
  readonly cachedWritePer1MUsd?: number;
  readonly thoughtPer1MUsd?: number;
}

/* - Validação e Cálculo de Custo - */

// Valida os dados de consumo vindos do provedor antes de calcular custo.

export function parseTokenUsage(raw: unknown): Result<TokenUsage> {
  const parsed = tokenUsageSchema.safeParse(raw);

  if (!parsed.success) {
    return err(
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

export function calculateExecutionCostUsd(usage: TokenUsage, pricing: ModelPricing): number {
  const perMillion = 1_000_000;
  const inputCost = (usage.inputTokens / perMillion) * pricing.inputPer1MUsd;
  const outputCost = (usage.outputTokens / perMillion) * pricing.outputPer1MUsd;

  const cachedReadCost = ((usage.cachedReadTokens ?? 0) / perMillion) * (pricing.cachedReadPer1MUsd ?? pricing.inputPer1MUsd);

  const cachedWriteCost = ((usage.cachedWriteTokens ?? 0) / perMillion) * (pricing.cachedWritePer1MUsd ?? pricing.inputPer1MUsd);

  const thoughtCost = ((usage.thoughtTokens ?? 0) / perMillion) * (pricing.thoughtPer1MUsd ?? pricing.outputPer1MUsd);

  const total = inputCost + outputCost + cachedReadCost + cachedWriteCost + thoughtCost;

  if (!Number.isFinite(total) || total < 0) {
    return 0;
  }

  return Number(total.toFixed(6));
}
