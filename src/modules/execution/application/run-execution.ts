import { createAppError, failure, ok, type Result } from "@/shared/errors";
import { filterWorkspaceCopyEntries } from "@/modules/guard/domain/path-policy";
import { redactAgentOutput } from "@/modules/redactor/application/redact-agent-output";
import type {
  FilePort,
  ProviderEvent,
  ProviderPort,
  SandboxHandle,
  SandboxLimits,
  SandboxPort,
  StoragePort,
  TokenUsage,
} from "@/shared/ports";
import type { ModelPricing } from "../domain/cost";
import type { ExecutionLimits } from "../domain/limits";
import { evaluateExecutionUsage } from "./evaluate-execution-usage";

/* - Tipos do Orquestrador - */

export interface RunExecutionInput {
  readonly projectId: string;
  readonly userId: string;
  readonly projectRoot: string;
  readonly workCopyPath: string;
  readonly sessionVolumePath: string;
  readonly sandboxImage: string;
  readonly prompt: string;
  readonly pricing: ModelPricing;
  readonly limits: ExecutionLimits;
  readonly sandboxLimits: SandboxLimits;
  readonly extraSensitivePatterns?: readonly RegExp[];
  readonly pathGrants?: readonly string[];
  readonly signal?: AbortSignal;
  readonly now?: () => number;
  readonly ports: {
    readonly filePort: FilePort;
    readonly sandboxPort: SandboxPort;
    readonly providerPort: ProviderPort;
    readonly storagePort: StoragePort;
  };
}

export interface RunExecutionOutcome {
  readonly executionId: string;
  readonly status: "AWAITING_APPROVAL" | "CANCELLED" | "FAILED";
  readonly baselineHashes: ReadonlyMap<string, string>;
  readonly excludedSensitive: readonly string[];
  readonly rejectedUnsafe: readonly string[];
  readonly totalTokens: number | null;
  readonly costUsd: number | null;
  readonly stopReason: string;
  readonly redactedMessages: readonly string[];
}

/* - Helpers Internos - */

function formatRedactedEventPayload(event: ProviderEvent): string {
  switch (event.type) {
    case "message":
      return redactAgentOutput(event.text).text;
    case "tool_call":
      return redactAgentOutput(`${event.name}: ${event.summary}`).text;
    case "usage":
      return JSON.stringify(event.usage);
    case "completed":
      return redactAgentOutput(event.stopReason).text;
  }
}

/* - Caso de Uso Principal (RF05, RF08, RF11, RF12, RF14, RF20) - */

// Orquestra cópia isolada, contêiner Docker, adaptador ACP, Redator e telemetria.

export async function runExecution(
  input: RunExecutionInput,
): Promise<Result<RunExecutionOutcome>> {
  const { filePort, sandboxPort, providerPort, storagePort } = input.ports;
  const now = input.now ?? Date.now;
  const startedAt = now();

  const created = await storagePort.createExecution({
    projectId: input.projectId,
    userId: input.userId,
    prompt: redactAgentOutput(input.prompt).text,
  });

  if (!created.ok) {
    return created;
  }

  const executionId = created.value.id;

  const entriesResult = await filePort.listEntries(input.projectRoot);
  if (!entriesResult.ok) {
    await storagePort.updateExecutionStatus({
      executionId,
      userId: input.userId,
      status: "FAILED",
      stopReason: "FILE_LIST_ERROR",
    });
    return entriesResult;
  }

  const filtered = filterWorkspaceCopyEntries({
    entries: entriesResult.value,
    extraSensitivePatterns: input.extraSensitivePatterns,
    pathGrants: input.pathGrants,
  });

  const baselineHashes = new Map<string, string>();
  for (const relativePath of filtered.allowedPaths) {
    const hashResult = await filePort.hashFile(input.projectRoot, relativePath);
    if (!hashResult.ok) {
      await storagePort.updateExecutionStatus({
        executionId,
        userId: input.userId,
        status: "FAILED",
        stopReason: "BASELINE_HASH_ERROR",
      });
      return hashResult;
    }
    baselineHashes.set(relativePath, hashResult.value);
  }

  const copyResult = await filePort.copyAllowedFiles(
    input.projectRoot,
    input.workCopyPath,
    filtered.allowedPaths,
  );
  if (!copyResult.ok) {
    await storagePort.updateExecutionStatus({
      executionId,
      userId: input.userId,
      status: "FAILED",
      stopReason: "WORKCOPY_FAILED",
    });
    return copyResult;
  }

  const sandboxReady = await sandboxPort.isAvailable();
  if (!sandboxReady) {
    await storagePort.updateExecutionStatus({
      executionId,
      userId: input.userId,
      status: "FAILED",
      stopReason: "SANDBOX_UNAVAILABLE",
    });
    return failure(
      createAppError(
        "SANDBOX_UNAVAILABLE",
        "O ambiente isolado Docker não está disponível no momento.",
        "Inicie o Docker Desktop e tente executar a tarefa novamente.",
      ),
    );
  }

  const sandboxStart = await sandboxPort.start({
    workCopyPath: input.workCopyPath,
    sessionVolumePath: input.sessionVolumePath,
    image: input.sandboxImage,
    limits: input.sandboxLimits,
  });

  if (!sandboxStart.ok) {
    await storagePort.updateExecutionStatus({
      executionId,
      userId: input.userId,
      status: "FAILED",
      stopReason: "SANDBOX_START_FAILED",
    });
    return sandboxStart;
  }

  const handle: SandboxHandle = sandboxStart.value;
  let sequenceNumber = 1;
  let iterations = 0;
  let latestUsage: TokenUsage | null = null;
  let limitBreachedReason: string | null = null;
  const redactedMessages: string[] = [];

  try {
    await storagePort.updateExecutionStatus({
      executionId,
      userId: input.userId,
      status: "RUNNING",
    });

    const providerResult = await providerPort.runPrompt(
      {
        workspacePath: input.workCopyPath,
        prompt: input.prompt,
        signal: input.signal,
      },
      async (event) => {
        const currentSeq = sequenceNumber++;
        const redactedPayload = formatRedactedEventPayload(event);

        if (event.type === "message") {
          redactedMessages.push(redactedPayload);
        } else if (event.type === "tool_call") {
          iterations += 1;
        } else if (event.type === "usage" || (event.type === "completed" && event.usage)) {
          latestUsage = event.usage ?? latestUsage;
        }

        await storagePort.appendEvent({
          executionId,
          sequenceNumber: currentSeq,
          type: event.type,
          redactedPayload,
        });

        const evaluation = evaluateExecutionUsage({
          rawUsage: latestUsage,
          pricing: input.pricing,
          limits: input.limits,
          iterations,
          activeMilliseconds: Math.max(0, now() - startedAt),
        });

        if (evaluation.ok && evaluation.value.limitCheck.exceeded) {
          limitBreachedReason = evaluation.value.limitCheck.reason;
        }
      },
    );

    const finalUsage =
      providerResult.ok && providerResult.value.usage ? providerResult.value.usage : latestUsage;

    const finalEval = evaluateExecutionUsage({
      rawUsage: finalUsage,
      pricing: input.pricing,
      limits: input.limits,
      iterations,
      activeMilliseconds: Math.max(0, now() - startedAt),
    });

    const totalTokens = finalEval.ok ? finalEval.value.totalTokens : null;
    const costUsd = finalEval.ok ? finalEval.value.costUsd : null;

    if (input.signal?.aborted) {
      await storagePort.updateExecutionStatus({
        executionId,
        userId: input.userId,
        status: "CANCELLED",
        totalTokens: totalTokens ?? undefined,
        costUsd: costUsd ?? undefined,
        stopReason: "CANCELLED_BY_USER",
      });
      return ok({
        executionId,
        status: "CANCELLED",
        baselineHashes,
        excludedSensitive: filtered.excludedSensitive,
        rejectedUnsafe: filtered.rejectedUnsafe,
        totalTokens,
        costUsd,
        stopReason: "CANCELLED_BY_USER",
        redactedMessages,
      });
    }

    const finalLimitReason =
      finalEval.ok && finalEval.value.limitCheck.exceeded ? finalEval.value.limitCheck.reason : null;

    if (!providerResult.ok || limitBreachedReason || finalLimitReason) {
      const stopReason = limitBreachedReason ?? finalLimitReason ?? "PROVIDER_FAILED";

      await storagePort.updateExecutionStatus({
        executionId,
        userId: input.userId,
        status: "FAILED",
        totalTokens: totalTokens ?? undefined,
        costUsd: costUsd ?? undefined,
        stopReason,
      });

      return ok({
        executionId,
        status: "FAILED",
        baselineHashes,
        excludedSensitive: filtered.excludedSensitive,
        rejectedUnsafe: filtered.rejectedUnsafe,
        totalTokens,
        costUsd,
        stopReason,
        redactedMessages,
      });
    }

    const stopReason = providerResult.value.stopReason;
    await storagePort.updateExecutionStatus({
      executionId,
      userId: input.userId,
      status: "AWAITING_APPROVAL",
      totalTokens: totalTokens ?? undefined,
      costUsd: costUsd ?? undefined,
      stopReason,
    });

    return ok({
      executionId,
      status: "AWAITING_APPROVAL",
      baselineHashes,
      excludedSensitive: filtered.excludedSensitive,
      rejectedUnsafe: filtered.rejectedUnsafe,
      totalTokens,
      costUsd,
      stopReason,
      redactedMessages,
    });
  } finally {
    // Regra 03: contêiner sempre encerrado ao final ou em falha/cancelamento.
    await sandboxPort.stop(handle);
  }
}
