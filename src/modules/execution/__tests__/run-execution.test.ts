import { describe, expect, it } from "vitest";
import { ok, type Result } from "@/shared/errors";
import type {
  ExecutionEventInput,
  ExecutionStatus,
  ExecutionSummary,
  FileEntryInfo,
  FilePort,
  ProviderEvent,
  ProviderPort,
  SandboxHandle,
  SandboxPort,
  StoragePort,
} from "@/shared/ports";
import { runExecution } from "../application/run-execution";

function createFakeFilePort(entries: FileEntryInfo[], hashes: Record<string, string>) {
  const copiedPaths: string[] = [];

  const filePort: FilePort = {
    async listEntries() {
      return ok(entries);
    },
    async hashFile(_root, relativePath) {
      return ok(hashes[relativePath] ?? "hash-default");
    },
    async exists(_root, relativePath) {
      return ok(Boolean(hashes[relativePath]));
    },
    async isSymlink() {
      return ok(false);
    },
    async copyAllowedFiles(_src, _target, allowed) {
      copiedPaths.push(...allowed);
      return ok(undefined);
    },
    async applyDiffAtomically() {
      return ok(undefined);
    },
  };

  return { filePort, copiedPaths };
}

function createFakeSandboxPort(available = true) {
  let started = 0;
  let stopped = 0;

  const sandboxPort: SandboxPort = {
    async isAvailable() {
      return available;
    },
    async start(): Promise<Result<SandboxHandle>> {
      started += 1;
      return ok({ containerId: "container-123" });
    },
    async stop() {
      stopped += 1;
      return ok(undefined);
    },
  };

  return {
    sandboxPort,
    getCounts: () => ({ started, stopped }),
  };
}

function createFakeStoragePort() {
  const statuses: ExecutionStatus[] = [];
  const events: ExecutionEventInput[] = [];
  let lastStopReason: string | undefined;

  const storagePort: StoragePort = {
    async createExecution(input): Promise<Result<ExecutionSummary>> {
      statuses.push("PREPARING");
      return ok({
        id: "exec-1",
        projectId: input.projectId,
        userId: input.userId,
        status: "PREPARING",
        totalTokens: null,
        costUsd: null,
        stopReason: null,
        createdAt: new Date("2027-01-01T00:00:00Z"),
      });
    },
    async updateExecutionStatus(input) {
      statuses.push(input.status);
      lastStopReason = input.stopReason;
      return ok(undefined);
    },
    async appendEvent(event) {
      events.push(event);
      return ok(undefined);
    },
  };

  return {
    storagePort,
    statuses,
    events,
    getLastStopReason: () => lastStopReason,
  };
}

describe("runExecution (Orquestrador MVP)", () => {
  const baseEntries: FileEntryInfo[] = [
    { relativePath: "src/index.ts", isSymlink: false, isDirectory: false, sizeBytes: 120 },
    { relativePath: ".env", isSymlink: false, isDirectory: false, sizeBytes: 64 },
    { relativePath: "link.ts", isSymlink: true, isDirectory: false, sizeBytes: 10 },
  ];

  const basePricing = {
    inputPerMillionUsd: 1,
    outputPerMillionUsd: 2,
  };

  const baseLimits = {
    maxTokens: 50000,
    maxCostUsd: 5,
    maxIterations: 5,
    maxActiveMilliseconds: 60000,
  };

  const baseSandboxLimits = {
    cpuCount: 2,
    memoryMegabytes: 1024,
    pidsLimit: 128,
    timeoutMilliseconds: 60000,
  };

  it("exclui .env e symlinks, redige segredos, encerra contêiner e termina em AWAITING_APPROVAL", async () => {
    const { filePort, copiedPaths } = createFakeFilePort(baseEntries, { "src/index.ts": "h1" });
    const sandbox = createFakeSandboxPort(true);
    const storage = createFakeStoragePort();

    const providerPort: ProviderPort = {
      async runPrompt(_req, onEvent) {
        const events: ProviderEvent[] = [
          { type: "tool_call", name: "edit_file", summary: "edit src/index.ts" },
          { type: "message", text: "Chave falsa AIzaSyDummySecretValue1234567890 removida." },
          {
            type: "completed",
            stopReason: "end_turn",
            usage: { inputTokens: 1000, outputTokens: 500, totalTokens: 1500 },
          },
        ];
        for (const ev of events) {
          await onEvent(ev);
        }
        return ok({
          stopReason: "end_turn",
          usage: { inputTokens: 1000, outputTokens: 500, totalTokens: 1500 },
        });
      },
      async cancel() {
        return ok(undefined);
      },
    };

    const result = await runExecution({
      projectId: "proj-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      workCopyPath: "C:\\tmp\\work-1",
      sessionVolumePath: "C:\\tmp\\sess",
      sandboxImage: "negan-sandbox:latest",
      prompt: "Refatorar src/index.ts",
      pricing: basePricing,
      limits: baseLimits,
      sandboxLimits: baseSandboxLimits,
      now: () => 1000,
      ports: { filePort, sandboxPort: sandbox.sandboxPort, providerPort, storagePort: storage.storagePort },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.status).toBe("AWAITING_APPROVAL");
    expect(copiedPaths).toEqual(["src/index.ts"]);
    expect(result.value.excludedSensitive).toEqual([".env"]);
    expect(result.value.rejectedUnsafe).toEqual(["link.ts"]);
    expect(result.value.totalTokens).toBe(1500);
    expect(result.value.costUsd).toBeCloseTo(0.002, 6);
    expect(result.value.redactedMessages[0]).not.toContain("AIzaSyDummySecretValue1234567890");
    expect(sandbox.getCounts()).toEqual({ started: 1, stopped: 1 });
    expect(storage.statuses).toEqual(["PREPARING", "RUNNING", "AWAITING_APPROVAL"]);
  });

  it("encerra contêiner no finally e falha quando excede limite de iterações", async () => {
    const { filePort } = createFakeFilePort(baseEntries, { "src/index.ts": "h1" });
    const sandbox = createFakeSandboxPort(true);
    const storage = createFakeStoragePort();

    const providerPort: ProviderPort = {
      async runPrompt(_req, onEvent) {
        await onEvent({ type: "tool_call", name: "t1", summary: "1" });
        await onEvent({ type: "tool_call", name: "t2", summary: "2" });
        return ok({ stopReason: "end_turn" });
      },
      async cancel() {
        return ok(undefined);
      },
    };

    const result = await runExecution({
      projectId: "proj-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      workCopyPath: "C:\\tmp\\work-1",
      sessionVolumePath: "C:\\tmp\\sess",
      sandboxImage: "negan-sandbox:latest",
      prompt: "Teste limite",
      pricing: basePricing,
      limits: { ...baseLimits, maxIterations: 1 },
      sandboxLimits: baseSandboxLimits,
      now: () => 1000,
      ports: { filePort, sandboxPort: sandbox.sandboxPort, providerPort, storagePort: storage.storagePort },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.status).toBe("FAILED");
    expect(sandbox.getCounts()).toEqual({ started: 1, stopped: 1 });
  });

  it("marca CANCELLED e encerra contêiner quando AbortSignal é acionado", async () => {
    const { filePort } = createFakeFilePort(baseEntries, { "src/index.ts": "h1" });
    const sandbox = createFakeSandboxPort(true);
    const storage = createFakeStoragePort();
    const controller = new AbortController();

    const providerPort: ProviderPort = {
      async runPrompt(_req, onEvent) {
        await onEvent({ type: "message", text: "Iniciando..." });
        controller.abort();
        return ok({ stopReason: "cancelled" });
      },
      async cancel() {
        return ok(undefined);
      },
    };

    const result = await runExecution({
      projectId: "proj-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      workCopyPath: "C:\\tmp\\work-1",
      sessionVolumePath: "C:\\tmp\\sess",
      sandboxImage: "negan-sandbox:latest",
      prompt: "Cancelar no meio",
      pricing: basePricing,
      limits: baseLimits,
      sandboxLimits: baseSandboxLimits,
      signal: controller.signal,
      now: () => 1000,
      ports: { filePort, sandboxPort: sandbox.sandboxPort, providerPort, storagePort: storage.storagePort },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.status).toBe("CANCELLED");
    expect(sandbox.getCounts()).toEqual({ started: 1, stopped: 1 });
  });

  it("retorna SANDBOX_UNAVAILABLE quando Docker não está disponível", async () => {
    const { filePort } = createFakeFilePort(baseEntries, { "src/index.ts": "h1" });
    const sandbox = createFakeSandboxPort(false);
    const storage = createFakeStoragePort();

    const providerPort: ProviderPort = {
      async runPrompt() {
        return ok({ stopReason: "end_turn" });
      },
      async cancel() {
        return ok(undefined);
      },
    };

    const result = await runExecution({
      projectId: "proj-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      workCopyPath: "C:\\tmp\\work-1",
      sessionVolumePath: "C:\\tmp\\sess",
      sandboxImage: "negan-sandbox:latest",
      prompt: "Sem docker",
      pricing: basePricing,
      limits: baseLimits,
      sandboxLimits: baseSandboxLimits,
      ports: { filePort, sandboxPort: sandbox.sandboxPort, providerPort, storagePort: storage.storagePort },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.error.code).toBe("SANDBOX_UNAVAILABLE");
    expect(storage.statuses).toEqual(["PREPARING", "FAILED"]);
  });
});
