"use server";

import { auth } from "@/auth";
import { listExecutionsForUser } from "@/modules/execution/infrastructure/database/prisma-logs-cost-settings-db";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { ExecutionLogDTO } from "@/types/logs-cost-settings";

export async function listLogsAction(): Promise<Result<ExecutionLogDTO[]>> {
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
