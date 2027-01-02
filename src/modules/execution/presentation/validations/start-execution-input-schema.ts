import { z } from "zod";

export const startExecutionInputSchema = z.object({
  projectId: z.string().trim().min(1, "Selecione um projeto antes de executar."),
  prompt: z.string().trim().min(1, "Descreva a tarefa para o agente.").max(12000),
});
