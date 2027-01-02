"use server";

import { auth } from "@/auth";
import {
  createProjectForUser,
  listProjectsForUser,
} from "@/modules/execution/infrastructure/prisma-project-repository";
import {
  createProjectInputSchema,
  type ProjectSummaryDto,
} from "@/modules/execution/presentation/project-schemas";
import { createAppError, failure, ok, type Result } from "@/shared/errors";

/* - Server Actions de Projetos - */

export async function listProjectsAction(): Promise<Result<ProjectSummaryDto[]>> {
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

export async function createProjectAction(rawInput: {
  name: string;
  path: string;
}): Promise<Result<ProjectSummaryDto>> {
  const session = await auth();

  if (!session?.user?.id) {
    return failure(
      createAppError("UNAUTHORIZED", "Sessão expirada ou inválida.", "Faça login novamente."),
    );
  }

  const parsed = createProjectInputSchema.safeParse(rawInput);

  if (!parsed.success) {
    return failure(
      createAppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Dados do projeto inválidos.",
        "Revise o nome e o caminho da pasta.",
      ),
    );
  }

  try {
    const project = await createProjectForUser({
      userId: session.user.id,
      name: parsed.data.name,
      path: parsed.data.path,
    });

    return ok(project);
  } catch (error: unknown) {
    console.error("PROJECT_CREATE_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });

    return failure(
      createAppError(
        "PROJECT_CREATE_ERROR",
        "Não foi possível salvar o projeto.",
        "Tente novamente em instantes.",
      ),
    );
  }
}
