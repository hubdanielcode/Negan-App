"use server";

import os from "node:os";
import path from "node:path";
import { auth } from "@/auth";
import { runExecution } from "@/modules/execution/application/run-execution";
import { AcpProviderAdapter } from "@/modules/execution/infrastructure/adapters/acp-provider-adapter";
import { DockerSandboxAdapter } from "@/modules/execution/infrastructure/adapters/docker-sandbox-adapter";
import { PrismaStorageAdapter } from "@/modules/execution/infrastructure/adapters/prisma-storage-adapter";
import {
  cleanupWorkCopyDirectory,
  computeWorkspaceDiff,
  savePendingExecution,
} from "@/modules/execution/infrastructure/workspace-diff";
import { isHighRiskDiffPath } from "@/modules/guard/domain/path-policy";
import { NodeFileAdapter } from "@/modules/guard/infrastructure/adapters/node-file-adapter";
import { prisma } from "@/shared/database/prisma";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { ExecutionDiffFileDTO, ExecutionRunDTO } from "@/types/execution";
import { startExecutionInputSchema } from "../validations/start-execution-input-schema";

function generateWorkDirSuffix(): string {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function resolveOwnedProjectRoot(userId: string, projectId: string): Promise<string | null> {
  const deviceName = os.hostname() || "windows-local";
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
    select: {
      locations: {
        where: { device: { userId, name: deviceName } },
        take: 1,
        select: { path: true },
      },
    },
  });

  return project?.locations[0]?.path ?? null;
}

export async function startExecutionAction(rawInput: {
  projectId: string;
  prompt: string;
}): Promise<Result<ExecutionRunDTO>> {
  const session = await auth();
  if (!session?.user?.id) {
    return failure(createAppError("UNAUTHORIZED", "Sessão expirada ou inválida.", "Faça login novamente."));
  }

  const parsed = startExecutionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return failure(
      createAppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Dados da tarefa inválidos.",
        "Selecione um projeto e informe a tarefa.",
      ),
    );
  }

  const userId = session.user.id;
  const projectRoot = await resolveOwnedProjectRoot(userId, parsed.data.projectId);

  if (!projectRoot) {
    return failure(
      createAppError(
        "PROJECT_NOT_FOUND",
        "Projeto não encontrado ou sem caminho configurado neste dispositivo.",
        "Selecione ou cadastre o projeto em Projeto.",
      ),
    );
  }

  const workCopyPath = path.join(os.tmpdir(), "negan-work", generateWorkDirSuffix());
  const sessionVolumePath = path.join(os.tmpdir(), "negan-agy-session");

  const filePort = new NodeFileAdapter();
  const sandboxPort = new DockerSandboxAdapter();
  const providerPort = new AcpProviderAdapter();
  const storagePort = new PrismaStorageAdapter();

  try {
    const result = await runExecution({
      projectId: parsed.data.projectId,
      userId,
      projectRoot,
      workCopyPath,
      sessionVolumePath,
      sandboxImage: "negan-sandbox:latest",
      prompt: parsed.data.prompt,
      pricing: { inputPerMillionUsd: 0.3, outputPerMillionUsd: 1.2 },
      limits: {
        maxTokens: 150_000,
        maxCostUsd: 2,
        maxIterations: 15,
        maxActiveMilliseconds: 10 * 60 * 1000,
      },
      sandboxLimits: {
        cpuCount: 2,
        memoryMegabytes: 2048,
        pidsLimit: 128,
        timeoutMilliseconds: 10 * 60 * 1000,
      },
      ports: { filePort, sandboxPort, providerPort, storagePort },
    });

    if (!result.ok) {
      await cleanupWorkCopyDirectory(workCopyPath);
      return result;
    }

    const changes = await computeWorkspaceDiff(
      projectRoot,
      workCopyPath,
      result.value.baselineHashes,
      filePort,
    );

    const diffFiles: ExecutionDiffFileDTO[] = changes.map((change) => ({
      relativePath: change.relativePath,
      kind: change.kind,
      oldContent: change.oldContent,
      newContent: change.newContent,
      isBinary: change.isBinary,
      isHighRisk: isHighRiskDiffPath(change.relativePath, change.isExecutable),
    }));

    const highRiskPaths = diffFiles.filter((file) => file.isHighRisk).map((file) => file.relativePath);

    if (result.value.status === "AWAITING_APPROVAL" && changes.length > 0) {
      savePendingExecution({
        executionId: result.value.executionId,
        userId,
        projectRoot,
        workCopyPath,
        baselineHashes: result.value.baselineHashes,
        changes,
      });
    } else {
      await cleanupWorkCopyDirectory(workCopyPath);
    }

    return ok({
      executionId: result.value.executionId,
      status: result.value.status,
      messages: result.value.redactedMessages,
      diffFiles,
      highRiskPaths,
      totalTokens: result.value.totalTokens,
      costUsd: result.value.costUsd,
      stopReason: result.value.stopReason,
    });
  } catch (error: unknown) {
    console.error("EXECUTION_START_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    await cleanupWorkCopyDirectory(workCopyPath);
    return failure(
      createAppError(
        "EXECUTION_ERROR",
        "Não foi possível concluir a execução da tarefa.",
        "Verifique o Docker e as credenciais no Vault e tente novamente.",
      ),
    );
  }
}
