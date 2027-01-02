import { z } from "zod";

export const settingsLimitsSchema = z.object({
  agentName: z.string().trim().min(1, "Informe o nome do agente.").max(80),
  maxTokens: z.number().int().min(1000).max(5_000_000),
});
