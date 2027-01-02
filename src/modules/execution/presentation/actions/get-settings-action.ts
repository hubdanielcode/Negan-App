"use server";

import { auth } from "@/auth";
import { getSettingsForUser } from "@/modules/execution/infrastructure/database/prisma-logs-cost-settings-db";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { UserSettingsDTO } from "@/types/logs-cost-settings";

export async function getSettingsAction(): Promise<Result<UserSettingsDTO>> {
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
