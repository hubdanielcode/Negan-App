import "server-only";
import os from "node:os";
import { redactText } from "@/modules/redactor";
import { prisma } from "@/shared/database/prisma";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type {
  ExecutionEventInput,
  ExecutionStatus,
  ExecutionSummary,
  StoragePort,
} from "@/shared/ports/storage-port";

/* - Adaptador Prisma para StoragePort - */

function getDatabaseErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code?: unknown }).code ?? "UNKNOWN");
  }

  return "UNKNOWN";
}

async function resolveLocalDeviceId(userId: string): Promise<string> {
  const deviceName = os.hostname() || "windows-local";

  const existing = await prisma.device.findFirst({
    where: { userId, name: deviceName },
    select: { id: true },
  });

  if (existing) {
    return existing.id;
  }

  const created = await prisma.device.create({
    data: { userId, name: deviceName },
    select: { id: true },
  });

  return created.id;
}

async function resolveDefaultAgentConfigId(userId: string): Promise<string> {
  const existing = await prisma.agentConfig.findFirst({
    where: { ownerId: userId },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  if (existing) {
    return existing.id;
  }

  const created = await prisma.agentConfig.create({
    data: {
      ownerId: userId,
      name: "Padrão",
      provider: "agy",
      model: "gemini-2.5-pro",
      instructions: "",
      maxTokens: 200_000,
      maxCostUsd: 2.0,
      maxIterations: 20,
      maxActiveSeconds: 300,
    },
    select: { id: true },
  });

  return created.id;
}

export class PrismaStorageAdapter implements StoragePort {
  async createExecution(input: {
    readonly projectId: string;
    readonly userId: string;
    readonly prompt: string;
  }): Promise<Result<ExecutionSummary>> {
    try {
      // Impõe propriedade do projeto antes de criar a execução (Regra 01 / IDOR).

      const project = await prisma.project.findFirst({
        where: { id: input.projectId, ownerId: input.userId },
        select: { id: true },
      });

      if (!project) {
        return failure(
          createAppError("PROJECT_NOT_FOUND", "Projeto não encontrado.", "Selecione um projeto válido."),
        );
      }

      const [deviceId, agentConfigId] = await Promise.all([
        resolveLocalDeviceId(input.userId),
        resolveDefaultAgentConfigId(input.userId),
      ]);

      const redactedPrompt = redactText(input.prompt);

      const chat = await prisma.chat.create({
        data: {
          projectId: project.id,
          provider: "agy",
          title: redactedPrompt.slice(0, 80) || "Nova tarefa",
        },
        select: { id: true },
      });

      const execution = await prisma.execution.create({
        data: {
          chatId: chat.id,
          agentConfigId,
          deviceId,
          task: redactedPrompt,
          status: "PREPARING",
        },
        select: {
          id: true,
          status: true,
          tokensIn: true,
          tokensOut: true,
          costUsd: true,
          stopReason: true,
          createdAt: true,
        },
      });

      const totalTokens =
        execution.tokensIn !== null || execution.tokensOut !== null
          ? (execution.tokensIn ?? 0) + (execution.tokensOut ?? 0)
          : null;

      return ok({
        id: execution.id,
        projectId: project.id,
        userId: input.userId,
        status: execution.status,
        totalTokens,
        costUsd: execution.costUsd !== null ? Number(execution.costUsd) : null,
        stopReason: execution.stopReason,
        createdAt: execution.createdAt,
      });
    } catch (error: unknown) {
      console.error("STORAGE_CREATE_EXECUTION_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
        code: getDatabaseErrorCode(error),
      });

      return failure(
        createAppError(
          "STORAGE_ERROR",
          "Não foi possível registrar a execução.",
          "Verifique a conexão com o banco e tente novamente.",
        ),
      );
    }
  }

  async updateExecutionStatus(input: {
    readonly executionId: string;
    readonly userId: string;
    readonly status: ExecutionStatus;
    readonly totalTokens?: number;
    readonly costUsd?: number;
    readonly stopReason?: string;
  }): Promise<Result<void>> {
    try {
      const existing = await prisma.execution.findFirst({
        where: {
          id: input.executionId,
          chat: {
            project: {
              ownerId: input.userId,
            },
          },
        },
        select: { id: true },
      });

      if (!existing) {
        return failure(
          createAppError("EXECUTION_NOT_FOUND", "Execução não encontrada.", "Atualize a lista de execuções."),
        );
      }

      await prisma.execution.update({
        where: { id: existing.id },
        data: {
          status: input.status,
          ...(input.totalTokens !== undefined ? { tokensIn: input.totalTokens, tokensOut: 0 } : {}),
          ...(input.costUsd !== undefined ? { costUsd: input.costUsd, costMeasured: true } : {}),
          ...(input.stopReason !== undefined ? { stopReason: input.stopReason } : {}),
        },
        select: { id: true },
      });

      return ok(undefined);
    } catch (error: unknown) {
      console.error("STORAGE_UPDATE_EXECUTION_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
        code: getDatabaseErrorCode(error),
      });

      return failure(
        createAppError(
          "STORAGE_ERROR",
          "Não foi possível atualizar a execução.",
          "Tente novamente em instantes.",
        ),
      );
    }
  }

  async appendEvent(event: ExecutionEventInput): Promise<Result<void>> {
    try {
      await prisma.executionEvent.create({
        data: {
          executionId: event.executionId,
          seq: event.sequenceNumber,
          type: event.type,
          payload: { text: event.redactedPayload },
        },
        select: { id: true },
      });

      return ok(undefined);
    } catch (error: unknown) {
      console.error("STORAGE_APPEND_EVENT_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
        code: getDatabaseErrorCode(error),
      });

      return failure(
        createAppError(
          "STORAGE_ERROR",
          "Não foi possível gravar o evento da execução.",
          "Verifique os logs locais para detalhes.",
        ),
      );
    }
  }
}
