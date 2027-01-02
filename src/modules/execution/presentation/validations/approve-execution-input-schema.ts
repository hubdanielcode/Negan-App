import { z } from "zod";

export const approveExecutionInputSchema = z.object({
  executionId: z.string().trim().min(1),
  highRiskConfirmed: z.boolean(),
});
