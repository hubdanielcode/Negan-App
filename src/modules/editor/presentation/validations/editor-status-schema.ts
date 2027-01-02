import { z } from "zod";

export const editorStatusSchema = z.object({
  available: z.boolean(),
  url: z.string().url().optional(),
});
