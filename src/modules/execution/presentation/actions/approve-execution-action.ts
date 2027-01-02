"use server";

import { auth } from "@/auth";
import { approveExecution, type ApproveExecutionOutcome } from "@/modules/execution/application/approve-execution";
import { PrismaStorageAdapter } from "@/modules/execution/infrastructure/adapters/prisma-storage-adapter";
import {
  cleanupWorkCopyDirectory,
  deletePendingExecution,
  getPendingExecution,
} from "@/modules/execution/infrastructure/workspace-diff";
import { NodeFileAdapter } from "@/modules/guard/infrastructure/adapters/node-file-adapter";
import { createAppError, failure, type Result } from "@/shared/errors";
import { approveExecutionInputSchema } from "../validations/approve-execution-input-schema";

export async function approveExecutionAction(rawInput: {
  executionId: string;
  highRiskConfirmed: boolean;
}): Promise<Result<ApproveExecutionOutcome>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada ou inválida.", "Faça login novamente."));
  }

  const parsed = approveExecutionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(createAppError("VALIDATION_ERROR", "Dados de aprovação inválidos.", "Tente novamente."));
  }

  const userId = session.user.id;
  const pending = getPendingExecution(userId, parsed.data.executionId);
  if (!pending) {
    return failure(
      createAppError(
        "EXECUTION_NOT_PENDING",
        "Execução não encontrada ou já finalizada.",
        "Inicie uma nova tarefa se precisar aplicar alterações.",
      ),
    );
  }

  try {
    const result = await approveExecution({
      executionId: pending.executionId,
      userId,
      projectRoot: pending.projectRoot,
      changes: pending.changes,
      baselineHashes: pending.baselineHashes,
      highRiskConfirmed: parsed.data.highRiskConfirmed,
      ports: {
        filePort: new NodeFileAdapter(),
        storagePort: new PrismaStorageAdapter(),
      },
    });

    if (result.ok && result.value.applied) {
      deletePendingExecution(userId, pending.executionId);
      await cleanupWorkCopyDirectory(pending.workCopyPath);
    }

    return result;
  } catch (error: unknown) {
    console.error("EXECUTION_APPROVE_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return failure(
      createAppError(
        "APPROVE_ERROR",
        "Falha ao aplicar as alterações no projeto.",
        "Nenhuma alteração foi gravada. Tente novamente.",
      ),
    );
  }
}
