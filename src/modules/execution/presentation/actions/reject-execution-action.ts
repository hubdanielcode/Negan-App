"use server";

import { auth } from "@/auth";
import { rejectExecution } from "@/modules/execution/application/approve-execution";
import { PrismaStorageAdapter } from "@/modules/execution/infrastructure/adapters/prisma-storage-adapter";
import {
  cleanupWorkCopyDirectory,
  deletePendingExecution,
  getPendingExecution,
} from "@/modules/execution/infrastructure/workspace-diff";
import { createAppError, failure, type Result } from "@/shared/errors";
import { rejectExecutionInputSchema } from "../validations/reject-execution-input-schema";

export async function rejectExecutionAction(rawInput: {
  executionId: string;
  comment?: string;
}): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada ou inválida.", "Faça login novamente."));
  }

  const parsed = rejectExecutionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(createAppError("VALIDATION_ERROR", "Comentário de rejeição inválido.", "Tente novamente."));
  }

  const userId = session.user.id;
  const pending = getPendingExecution(userId, parsed.data.executionId);

  try {
    const result = await rejectExecution({
      executionId: parsed.data.executionId,
      userId,
      comment: parsed.data.comment,
      sequenceNumber: 999,
      storagePort: new PrismaStorageAdapter(),
    });

    if (pending) {
      deletePendingExecution(userId, pending.executionId);
      await cleanupWorkCopyDirectory(pending.workCopyPath);
    }

    return result;
  } catch (error: unknown) {
    console.error("EXECUTION_REJECT_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return failure(
      createAppError("REJECT_ERROR", "Não foi possível registrar a rejeição.", "Tente novamente."),
    );
  }
}
