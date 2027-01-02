import { z } from "zod";

export const editorBoundsSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export type EditorBoundsInput = z.infer<typeof editorBoundsSchema>;
