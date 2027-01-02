import { createAppError, failure, ok, type Result } from "@/shared/errors";
import { verifyDiffBeforeApply } from "@/modules/guard/application/apply-guard";
import { isHighRiskDiffPath } from "@/modules/guard/domain/path-policy";
import { redactAgentOutput } from "@/modules/redactor/application/redact-agent-output";
import type { FileDiffEntry, FilePort, StoragePort } from "@/shared/ports";

/* - Tipos de Aprovação e Rejeição - */

export interface ApproveExecutionInput {
  readonly executionId: string;
  readonly userId: string;
  readonly projectRoot: string;
  readonly changes: readonly FileDiffEntry[];
  readonly baselineHashes: ReadonlyMap<string, string>;
  readonly highRiskConfirmed: boolean;
  readonly ports: {
    readonly filePort: FilePort;
    readonly storagePort: StoragePort;
  };
}

export interface ApproveExecutionOutcome {
  readonly applied: boolean;
  readonly conflictingPaths: readonly string[];
  readonly rejectedPaths: readonly string[];
  readonly reason?: string;
}

export interface RejectExecutionInput {
  readonly executionId: string;
  readonly userId: string;
  readonly comment?: string;
  readonly sequenceNumber: number;
  readonly storagePort: StoragePort;
}

/* - Aprovação Tudo-ou-Nada com Guard (RF09, RF10, RF27, RN01) - */

// Confirma alto risco, valida integridade via Guard e aplica o diff atomicamente no projeto real.

export async function approveExecution(
  input: ApproveExecutionInput,
): Promise<Result<ApproveExecutionOutcome>> {
  const { filePort, storagePort } = input.ports;

  const highRiskPaths = input.changes
    .filter((change) => isHighRiskDiffPath(change.relativePath, change.isExecutable))
    .map((change) => change.relativePath);

  if (highRiskPaths.length > 0 && !input.highRiskConfirmed) {
    return failure(
      createAppError(
        "HIGH_RISK_CONFIRMATION_REQUIRED",
        "O diff altera arquivos críticos de configuração, dependências ou executáveis.",
        "Revise os arquivos destacados e confirme a segunda verificação para aplicar.",
      ),
    );
  }

  const guardResult = await verifyDiffBeforeApply({
    projectRoot: input.projectRoot,
    changes: input.changes,
    baselineHashes: input.baselineHashes,
    filePort,
  });

  if (!guardResult.ok) {
    return guardResult;
  }

  if (!guardResult.value.approved) {
    return ok({
      applied: false,
      conflictingPaths: guardResult.value.conflictingPaths,
      rejectedPaths: guardResult.value.rejectedPaths,
      reason: guardResult.value.reason,
    });
  }

  const applyingUpdate = await storagePort.updateExecutionStatus({
    executionId: input.executionId,
    userId: input.userId,
    status: "APPLYING",
  });

  if (!applyingUpdate.ok) {
    return applyingUpdate;
  }

  const applyResult = await filePort.applyDiffAtomically(input.projectRoot, input.changes);

  if (!applyResult.ok) {
    await storagePort.updateExecutionStatus({
      executionId: input.executionId,
      userId: input.userId,
      status: "FAILED",
      stopReason: "APPLY_ATOMIC_FAILED",
    });
    return applyResult;
  }

  await storagePort.updateExecutionStatus({
    executionId: input.executionId,
    userId: input.userId,
    status: "COMPLETED",
    stopReason: "APPLIED_BY_USER",
  });

  return ok({
    applied: true,
    conflictingPaths: [],
    rejectedPaths: [],
  });
}

/* - Rejeição com Comentário Opcional (RF10, RF26) - */

export async function rejectExecution(input: RejectExecutionInput): Promise<Result<void>> {
  const trimmed = input.comment?.trim();

  if (trimmed) {
    const redacted = redactAgentOutput(trimmed).text;
    const eventResult = await input.storagePort.appendEvent({
      executionId: input.executionId,
      sequenceNumber: input.sequenceNumber,
      type: "user_rejection",
      redactedPayload: redacted,
    });

    if (!eventResult.ok) {
      return eventResult;
    }
  }

  return input.storagePort.updateExecutionStatus({
    executionId: input.executionId,
    userId: input.userId,
    status: "REJECTED",
    stopReason: "REJECTED_BY_USER",
  });
}
