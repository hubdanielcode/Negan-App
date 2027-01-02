"use server";

import { auth } from "@/auth";
import { saveAgentLimitsForUser } from "@/modules/execution/infrastructure/database/prisma-logs-cost-settings-db";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import { settingsLimitsSchema } from "../validations/settings-limits-schema";

export async function saveSettingsLimitsAction(rawInput: { agentName: string; maxTokens: number }): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada.", "Faça login novamente."));
  }

  const parsed = settingsLimitsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(createAppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Limites inválidos.", "Revise os valores."));
  }

  try {
    await saveAgentLimitsForUser(session.user.id, parsed.data.agentName, parsed.data.maxTokens);
    return ok(undefined);
  } catch (error: unknown) {
    console.error("SETTINGS_LIMITS_SAVE_FAILED", { name: error instanceof Error ? error.name : "UnknownError" });
    return failure(createAppError("SETTINGS_ERROR", "Não foi possível salvar os limites.", "Tente novamente."));
  }
}
