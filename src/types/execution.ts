export interface ExecutionDiffFileDTO {
  readonly relativePath: string;
  readonly kind: "created" | "modified" | "deleted";
  readonly oldContent: string | null;
  readonly newContent: string | null;
  readonly isBinary: boolean;
  readonly isHighRisk: boolean;
}

export interface ExecutionRunDTO {
  readonly executionId: string;
  readonly status: "AWAITING_APPROVAL" | "CANCELLED" | "FAILED";
  readonly messages: readonly string[];
  readonly diffFiles: readonly ExecutionDiffFileDTO[];
  readonly highRiskPaths: readonly string[];
  readonly totalTokens: number | null;
  readonly costUsd: number | null;
  readonly stopReason: string;
}

export interface ProjectSummaryDTO {
  readonly id: string;
  readonly name: string;
  readonly path: string | null;
  readonly updatedAt: string;
}
