import { z } from "zod";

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
