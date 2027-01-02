import { z } from "zod";

export const sensitivePatternsSchema = z.object({
  patterns: z.string().trim().min(1).max(4000),
});
