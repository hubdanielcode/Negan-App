"use server";

import { auth } from "@/auth";
import { saveSensitivePatternsForUser } from "@/modules/execution/infrastructure/database/prisma-logs-cost-settings-db";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import { sensitivePatternsSchema } from "../validations/sensitive-patterns-schema";

export async function saveSensitivePatternsAction(rawInput: { patterns: string }): Promise<Result<void>> {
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
