export interface ExecutionLogDTO {
  readonly id: string;
  readonly task: string;
  readonly projectName: string;
  readonly status: string;
  readonly stopReason: string | null;
  readonly totalTokens: number | null;
  readonly costUsd: number | null;
  readonly costMeasured: boolean;
  readonly createdAt: string;
}

export interface CodeburnBarDTO {
  readonly id: string;
  readonly name: string;
  readonly costUsd: number;
  readonly totalTokens: number;
}

export interface CodeburnSummaryDTO {
  readonly totalCostUsd: number;
  readonly measuredCount: number;
  readonly unmeasuredCount: number;
  readonly totalTokens: number;
  readonly tokensIn: number;
  readonly tokensOut: number;
  readonly approvedCount: number;
  readonly rejectedCount: number;
  readonly recentBars: readonly CodeburnBarDTO[];
}

export interface UserSettingsDTO {
  readonly agentName: string;
  readonly maxTokens: number;
  readonly sensitivePatterns: string;
}
