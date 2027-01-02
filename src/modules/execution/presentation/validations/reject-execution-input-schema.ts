import { z } from "zod";

export const rejectExecutionInputSchema = z.object({
  executionId: z.string().trim().min(1),
  comment: z.string().trim().max(2000).optional(),
});
