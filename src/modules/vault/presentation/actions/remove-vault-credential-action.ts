"use server";

import { auth } from "@/auth";
import { WindowsCredentialVault } from "@/modules/vault/infrastructure/adapters/windows-credential-vault";
import { createAppError, failure, ok, type Result } from "@/shared/errors";

const VAULT_AGY_KEY = "agy-session";

export async function removeVaultCredentialAction(): Promise<Result<{ connected: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const vault = new WindowsCredentialVault();
  const result = await vault.deleteSecret(VAULT_AGY_KEY);

  if (!result.ok) {
    return result;
  }

  return ok({ connected: false });
}
