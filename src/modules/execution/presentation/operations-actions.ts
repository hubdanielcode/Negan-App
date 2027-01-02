"use server";

import { z } from "zod";
import { auth } from "@/auth";
import {
  getCodeburnSummaryForUser,
  getSettingsForUser,
  listExecutionsForUser,
  saveAgentLimitsForUser,
  saveSensitivePatternsForUser,
  type CodeburnSummaryDto,
  type ExecutionLogDto,
  type UserSettingsDto,
} from "@/modules/execution/infrastructure/prisma-operations-repository";
import { WindowsCredentialVault } from "@/modules/vault/infrastructure/windows-credential-vault";
import { createAppError, failure, ok, type Result } from "@/shared/errors";

const VAULT_AGY_KEY = "agy-session";

const vaultCredentialSchema = z.object({
  secret: z.string().trim().min(1, "Informe a credencial do agente.").max(4096),
});

const settingsLimitsSchema = z.object({
  agentName: z.string().trim().min(1, "Informe o nome do agente.").max(80),
  maxTokens: z.number().int().min(1000).max(5_000_000),
});

const sensitivePatternsSchema = z.object({
  patterns: z.string().trim().min(1).max(4000),
});

/* - Logs & Codeburn - */

export async function listLogsAction(): Promise<Result<ExecutionLogDto[]>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  try {
    return ok(await listExecutionsForUser(session.user.id));
  } catch (error: unknown) {
    console.error("LOGS_LIST_FAILED", { name: error instanceof Error ? error.name : "UnknownError" });
    return failure(createAppError("LOGS_ERROR", "Não foi possível carregar os logs.", "Tente novamente."));
  }
}

export async function getCodeburnAction(): Promise<Result<CodeburnSummaryDto>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  try {
    return ok(await getCodeburnSummaryForUser(session.user.id));
  } catch (error: unknown) {
    console.error("CODEBURN_LOAD_FAILED", { name: error instanceof Error ? error.name : "UnknownError" });
    return failure(createAppError("CODEBURN_ERROR", "Não foi possível carregar os custos.", "Tente novamente."));
  }
}

/* - Vault (Credential Manager — nunca retorna o segredo ao cliente) - */

export async function getVaultStatusAction(): Promise<Result<{ connected: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const vault = new WindowsCredentialVault();
  const result = await vault.getSecret(VAULT_AGY_KEY);

  if (!result.ok) {
    return result;
  }

  return ok({ connected: Boolean(result.value) });
}

export async function saveVaultCredentialAction(rawInput: {
  secret: string;
}): Promise<Result<{ connected: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const parsed = vaultCredentialSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(
      createAppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Credencial inválida.", "Tente novamente."),
    );
  }

  const vault = new WindowsCredentialVault();
  const result = await vault.setSecret(VAULT_AGY_KEY, parsed.data.secret);

  if (!result.ok) {
    return result;
  }

  return ok({ connected: true });
}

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

/* - Settings - */

export async function getSettingsAction(): Promise<Result<UserSettingsDto>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  try {
    return ok(await getSettingsForUser(session.user.id));
  } catch (error: unknown) {
    console.error("SETTINGS_LOAD_FAILED", { name: error instanceof Error ? error.name : "UnknownError" });
    return failure(createAppError("SETTINGS_ERROR", "Não foi possível carregar as configurações.", "Tente novamente."));
  }
}

export async function saveSettingsLimitsAction(rawInput: {
  agentName: string;
  maxTokens: number;
}): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const parsed = settingsLimitsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(
      createAppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Limites inválidos.", "Revise os valores."),
    );
  }

  try {
    await saveAgentLimitsForUser(session.user.id, parsed.data.agentName, parsed.data.maxTokens);
    return ok(undefined);
  } catch (error: unknown) {
    console.error("SETTINGS_LIMITS_SAVE_FAILED", { name: error instanceof Error ? error.name : "UnknownError" });
    return failure(createAppError("SETTINGS_ERROR", "Não foi possível salvar os limites.", "Tente novamente."));
  }
}

export async function saveSensitivePatternsAction(rawInput: {
  patterns: string;
}): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const parsed = sensitivePatternsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(createAppError("VALIDATION_ERROR", "Lista de padrões inválida.", "Revise os padrões."));
  }

  try {
    await saveSensitivePatternsForUser(session.user.id, parsed.data.patterns);
    return ok(undefined);
  } catch (error: unknown) {
    console.error("SETTINGS_SENSITIVE_SAVE_FAILED", { name: error instanceof Error ? error.name : "UnknownError" });
    return failure(createAppError("SETTINGS_ERROR", "Não foi possível atualizar a lista.", "Tente novamente."));
  }
}
