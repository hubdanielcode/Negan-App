import { z } from "zod";

/* - Schemas de Projeto - */

export const createProjectInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do projeto.").max(120, "Nome muito longo."),
  path: z
    .string()
    .trim()
    .min(1, "Informe o caminho da pasta do projeto.")
    .max(500, "Caminho muito longo.")
    .refine((value) => !value.includes("\0"), "Caminho inválido.")
    .refine((value) => !value.split(/[\\/]/).includes(".."), "Caminho não pode conter '..'."),
});

export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;

export interface ProjectSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly path: string | null;
  readonly updatedAt: string;
}
