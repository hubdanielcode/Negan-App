"use server";

import { auth } from "@/auth";
import { WindowsCredentialVault } from "@/modules/vault/infrastructure/adapters/windows-credential-vault";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import { vaultCredentialSchema } from "../validations/vault-credential-schema";

const VAULT_AGY_KEY = "agy-session";

export async function saveVaultCredentialAction(rawInput: { secret: string }): Promise<Result<{ connected: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const parsed = vaultCredentialSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(createAppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Credencial inválida.", "Tente novamente."));
  }

  const vault = new WindowsCredentialVault();
  const result = await vault.setSecret(VAULT_AGY_KEY, parsed.data.secret);

  if (!result.ok) {
    return result;
  }

  return ok({ connected: true });
}
