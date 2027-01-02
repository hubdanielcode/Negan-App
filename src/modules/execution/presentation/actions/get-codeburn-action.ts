"use server";

import { auth } from "@/auth";
import { getCodeburnSummaryForUser } from "@/modules/execution/infrastructure/database/prisma-logs-cost-settings-db";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { CodeburnSummaryDTO } from "@/types/logs-cost-settings";

export async function getCodeburnAction(): Promise<Result<CodeburnSummaryDTO>> {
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
