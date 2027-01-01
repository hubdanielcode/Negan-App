import { z } from "zod";

/* - Schemas Zod do Editor Host - */

export const editorBoundsSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const editorStatusSchema = z.object({
  available: z.boolean(),
  url: z.string().url().optional(),
});

export type EditorBoundsInput = z.infer<typeof editorBoundsSchema>;
