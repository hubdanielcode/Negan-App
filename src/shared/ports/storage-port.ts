import type { Result } from "@/shared/errors";

/* - Tipos de Persistência - */

export type ExecutionStatus = "PREPARING" | "RUNNING" | "AWAITING_APPROVAL" | "APPLYING" | "COMPLETED" | "REJECTED" | "CANCELLED" | "FAILED";

export interface ExecutionSummary {
  readonly id: string;
  readonly projectId: string;
  readonly userId: string;
  readonly status: ExecutionStatus;
  readonly totalTokens: number | null;
  readonly costUsd: number | null;
  readonly stopReason: string | null;
  readonly createdAt: Date;
}

export interface ExecutionEventInput {
  readonly executionId: string;
  readonly sequenceNumber: number;
  readonly type: string;

  // Exige conteúdo já redigido para evitar gravação acidental de segredos no banco.

  readonly redactedPayload: string;
}

/* - Porta de Armazenamento - */

// Toda operação recebe userId da sessão do servidor para impedir acesso cruzado (IDOR).

export interface StoragePort {
  createExecution(input: { readonly projectId: string; readonly userId: string; readonly prompt: string }): Promise<Result<ExecutionSummary>>;

  updateExecutionStatus(input: {
    readonly executionId: string;
    readonly userId: string;
    readonly status: ExecutionStatus;
    readonly totalTokens?: number;
    readonly costUsd?: number;
    readonly stopReason?: string;
  }): Promise<Result<void>>;

  appendEvent(event: ExecutionEventInput): Promise<Result<void>>;
}
