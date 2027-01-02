import { z } from "zod";

export const vaultCredentialSchema = z.object({
  secret: z.string().trim().min(1, "Informe a credencial do agente.").max(4096),
});
