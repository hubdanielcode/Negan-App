import "server-only";
import { prisma } from "@/shared/database/prisma";

/* - DTOs das Telas Operacionais - */

export interface ExecutionLogDto {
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

export interface CodeburnBarDto {
  readonly id: string;
  readonly name: string;
  readonly costUsd: number;
  readonly totalTokens: number;
}

export interface CodeburnSummaryDto {
  readonly totalCostUsd: number;
  readonly measuredCount: number;
  readonly unmeasuredCount: number;
  readonly totalTokens: number;
  readonly tokensIn: number;
  readonly tokensOut: number;
  readonly approvedCount: number;
  readonly rejectedCount: number;
  readonly recentBars: readonly CodeburnBarDto[];
}

export interface UserSettingsDto {
  readonly agentName: string;
  readonly maxTokens: number;
  readonly sensitivePatterns: string;
}

const DEFAULT_SENSITIVE_PATTERNS = ".env\n.env.*\n**/*.pem\n**/*.key\nsecrets/**";

/* - Consultas de Logs e Codeburn (isoladas por ownerId) - */

export async function listExecutionsForUser(userId: string): Promise<ExecutionLogDto[]> {
  const rows = await prisma.execution.findMany({
    where: { chat: { project: { ownerId: userId } } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      task: true,
      status: true,
      stopReason: true,
      tokensIn: true,
      tokensOut: true,
      costUsd: true,
      costMeasured: true,
      createdAt: true,
      chat: { select: { project: { select: { name: true } } } },
    },
  });

  return rows.map((row) => {
    const tokensIn = row.tokensIn ?? 0;
    const tokensOut = row.tokensOut ?? 0;
    const hasTokens = row.tokensIn !== null || row.tokensOut !== null;

    return {
      id: row.id,
      task: row.task,
      projectName: row.chat.project.name,
      status: row.status,
      stopReason: row.stopReason,
      totalTokens: hasTokens ? tokensIn + tokensOut : null,
      costUsd: row.costUsd ? Number(row.costUsd) : null,
      costMeasured: row.costMeasured,
      createdAt: row.createdAt.toISOString(),
    };
  });
}

export async function getCodeburnSummaryForUser(userId: string): Promise<CodeburnSummaryDto> {
  const rows = await prisma.execution.findMany({
    where: { chat: { project: { ownerId: userId } } },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      task: true,
      status: true,
      tokensIn: true,
      tokensOut: true,
      costUsd: true,
      costMeasured: true,
    },
  });

  let totalCostUsd = 0;
  let measuredCount = 0;
  let unmeasuredCount = 0;
  let tokensIn = 0;
  let tokensOut = 0;
  let approvedCount = 0;
  let rejectedCount = 0;
  const recentBars: CodeburnBarDto[] = [];

  for (const row of rows) {
    if (row.costMeasured && row.costUsd !== null) {
      const cost = Number(row.costUsd);
      totalCostUsd += cost;
      measuredCount += 1;
      if (recentBars.length < 6) {
        recentBars.push({
          id: row.id,
          name: row.task.slice(0, 42),
          costUsd: cost,
          totalTokens: (row.tokensIn ?? 0) + (row.tokensOut ?? 0),
        });
      }
    } else {
      unmeasuredCount += 1;
    }

    tokensIn += row.tokensIn ?? 0;
    tokensOut += row.tokensOut ?? 0;

    if (row.status === "COMPLETED") approvedCount += 1;
    if (row.status === "REJECTED") rejectedCount += 1;
  }

  return {
    totalCostUsd,
    measuredCount,
    unmeasuredCount,
    totalTokens: tokensIn + tokensOut,
    tokensIn,
    tokensOut,
    approvedCount,
    rejectedCount,
    recentBars,
  };
}

/* - Configurações do Usuário (AgentConfig + Setting) - */

export async function getSettingsForUser(userId: string): Promise<UserSettingsDto> {
  const [agent, sensitiveSetting] = await Promise.all([
    prisma.agentConfig.findFirst({
      where: { ownerId: userId },
      orderBy: { createdAt: "asc" },
      select: { name: true, maxTokens: true },
    }),
    prisma.setting.findUnique({
      where: { ownerId_key: { ownerId: userId, key: "sensitive_patterns" } },
      select: { value: true },
    }),
  ]);

  return {
    agentName: agent?.name ?? "Negan Coder",
    maxTokens: agent?.maxTokens ?? 100_000,
    sensitivePatterns: sensitiveSetting?.value ?? DEFAULT_SENSITIVE_PATTERNS,
  };
}

export async function saveAgentLimitsForUser(
  userId: string,
  agentName: string,
  maxTokens: number,
): Promise<void> {
  const existing = await prisma.agentConfig.findFirst({
    where: { ownerId: userId },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });

  if (existing) {
    await prisma.agentConfig.update({
      where: { id: existing.id },
      data: { name: agentName, maxTokens },
    });
    return;
  }

  await prisma.agentConfig.create({
    data: {
      ownerId: userId,
      name: agentName,
      provider: "antigravity",
      model: "agy",
      instructions: "",
      maxTokens,
      maxIterations: 15,
      maxActiveSeconds: 600,
    },
  });
}

export async function saveSensitivePatternsForUser(
  userId: string,
  patterns: string,
): Promise<void> {
  await prisma.setting.upsert({
    where: { ownerId_key: { ownerId: userId, key: "sensitive_patterns" } },
    create: { ownerId: userId, key: "sensitive_patterns", value: patterns },
    update: { value: patterns },
  });
}
