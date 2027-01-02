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

export const startExecutionInputSchema = z.object({
  projectId: z.string().trim().min(1, "Selecione um projeto antes de executar."),
  prompt: z.string().trim().min(1, "Descreva a tarefa para o agente.").max(12000),
});

export const approveExecutionInputSchema = z.object({
  executionId: z.string().trim().min(1),
  highRiskConfirmed: z.boolean(),
});

export const rejectExecutionInputSchema = z.object({
  executionId: z.string().trim().min(1),
  comment: z.string().trim().max(2000).optional(),
});

export interface ExecutionDiffFileDto {
  readonly relativePath: string;
  readonly kind: "created" | "modified" | "deleted";
  readonly oldContent: string | null;
  readonly newContent: string | null;
  readonly isBinary: boolean;
  readonly isHighRisk: boolean;
}

export interface ExecutionRunDto {
  readonly executionId: string;
  readonly status: "AWAITING_APPROVAL" | "CANCELLED" | "FAILED";
  readonly messages: readonly string[];
  readonly diffFiles: readonly ExecutionDiffFileDto[];
  readonly highRiskPaths: readonly string[];
  readonly totalTokens: number | null;
  readonly costUsd: number | null;
  readonly stopReason: string;
}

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
