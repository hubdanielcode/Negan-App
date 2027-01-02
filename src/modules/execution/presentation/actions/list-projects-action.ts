"use server";

import { auth } from "@/auth";
import { listProjectsForUser } from "@/modules/execution/infrastructure/database/prisma-project-db";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { ProjectSummaryDTO } from "@/types/execution";

export async function listProjectsAction(): Promise<Result<ProjectSummaryDTO[]>> {
  const session = await auth();

  if (!session?.user?.id) {
    return failure(
      createAppError("UNAUTHORIZED", "Sessão expirada ou inválida.", "Faça login novamente."),
    );
  }

  try {
    const projects = await listProjectsForUser(session.user.id);

    return ok(projects);
  } catch (error: unknown) {
    console.error("PROJECT_LIST_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });

    return failure(
      createAppError(
        "PROJECT_LIST_ERROR",
        "Não foi possível carregar seus projetos.",
        "Verifique a conexão e tente novamente.",
      ),
    );
  }
}
