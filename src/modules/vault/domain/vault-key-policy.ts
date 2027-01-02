import { z } from "zod";

/* - Política de Chaves do Cofre - */

export const vaultKeySchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9._:-]{1,120}$/, "Chave de credencial inválida.");

export function buildVaultTargetName(key: string): string | null {
  const parsed = vaultKeySchema.safeParse(key);

  if (!parsed.success) {
    return null;
  }

  return `Negan:${parsed.data}`;
}
