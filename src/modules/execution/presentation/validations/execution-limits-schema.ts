import { z } from "zod";

export const executionLimitsSchema = z.object({
  maxTokens: z.number().int().positive().optional(),
  maxCostUsd: z.number().positive().optional(),
  maxIterations: z.number().int().positive(),
  maxActiveMilliseconds: z.number().int().positive(),
});

export type ExecutionLimitsInput = z.infer<typeof executionLimitsSchema>;
