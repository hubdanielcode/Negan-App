import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { NodeFileAdapter } from "@/modules/guard/infrastructure/adapters/node-file-adapter";

vi.mock("server-only", () => ({}));
import { ok, type Result } from "@/shared/errors";
import type {
  ExecutionEventInput,
  ExecutionStatus,
  ExecutionSummary,
  ProviderPort,
  SandboxHandle,
  SandboxPort,
  StoragePort,
} from "@/shared/ports";
import { approveExecution } from "../application/approve-execution";
import { runExecution } from "../application/run-execution";
import { computeWorkspaceDiff } from "../infrastructure/workspace-diff";

function createInMemoryStorage(): StoragePort {
  return {
    async createExecution(input): Promise<Result<ExecutionSummary>> {
      return ok({
        id: "exec-e2e-1",
        projectId: input.projectId,
        userId: input.userId,
        status: "PREPARING" as ExecutionStatus,
        totalTokens: null,
        costUsd: null,
        stopReason: null,
        createdAt: new Date("2027-01-01T00:00:00Z"),
      });
    },
    async updateExecutionStatus() {
      return ok(undefined);
    },
    async appendEvent(_event: ExecutionEventInput) {
      return ok(undefined);
    },
  };
}

function createFakeSandbox(): SandboxPort {
  return {
    async isAvailable() {
      return true;
    },
    async start(): Promise<Result<SandboxHandle>> {
      return ok({ containerId: "sandbox-e2e-1" });
    },
    async stop() {
      return ok(undefined);
    },
  };
}

describe("MVP End-to-End Integration (NodeFileAdapter + Orquestrador + Guard)", () => {
  it("executa na cópia isolada sem .env, calcula diff real e aplica atomicamente via Guard", async () => {
    const tempBase = await fs.mkdtemp(path.join(os.tmpdir(), "negan-mvp-e2e-"));
    const projectRoot = path.join(tempBase, "project");
    const workCopyPath = path.join(tempBase, "work");
    const sessionVolumePath = path.join(tempBase, "session");

    try {
      await fs.mkdir(path.join(projectRoot, "src"), { recursive: true });
      await fs.writeFile(path.join(projectRoot, "src", "app.ts"), "export const version = 1;\n", "utf8");
      await fs.writeFile(path.join(projectRoot, ".env"), "FAKE_SECRET=do_not_copy\n", "utf8");

      const filePort = new NodeFileAdapter();
      const storagePort = createInMemoryStorage();
      const sandboxPort = createFakeSandbox();

      const providerPort: ProviderPort = {
        async runPrompt(request, onEvent) {
          // Simula agente modificando src/app.ts e criando src/feature.ts dentro da cópia isolada.
          await fs.writeFile(
            path.join(request.workspacePath, "src", "app.ts"),
            "export const version = 2;\n",
            "utf8",
          );
          await fs.writeFile(
            path.join(request.workspacePath, "src", "feature.ts"),
            "export const feature = true;\n",
            "utf8",
          );
          await onEvent({ type: "message", text: "Alteração concluída na cópia." });
          return ok({
            stopReason: "end_turn",
            usage: { inputTokens: 800, outputTokens: 200, totalTokens: 1000 },
          });
        },
        async cancel() {
          return ok(undefined);
        },
      };

      const runResult = await runExecution({
        projectId: "proj-e2e",
        userId: "user-e2e",
        projectRoot,
        workCopyPath,
        sessionVolumePath,
        sandboxImage: "negan-sandbox:latest",
        prompt: "Atualize version para 2 e crie feature.ts",
        pricing: { inputPerMillionUsd: 0.3, outputPerMillionUsd: 1.2 },
        limits: { maxTokens: 50000, maxCostUsd: 2, maxIterations: 10, maxActiveMilliseconds: 60000 },
        sandboxLimits: { cpuCount: 2, memoryMegabytes: 1024, pidsLimit: 128, timeoutMilliseconds: 60000 },
        ports: { filePort, sandboxPort, providerPort, storagePort },
      });

      expect(runResult.ok).toBe(true);
      if (!runResult.ok) return;

      // .env nunca entra na cópia de trabalho.
      await expect(fs.access(path.join(workCopyPath, ".env"))).rejects.toThrow();

      const diff = await computeWorkspaceDiff(
        projectRoot,
        workCopyPath,
        runResult.value.baselineHashes,
        filePort,
      );

      expect(diff).toHaveLength(2);
      expect(diff.map((d) => `${d.kind}:${d.relativePath}`).sort()).toEqual([
        "created:src/feature.ts",
        "modified:src/app.ts",
      ]);

      const approveResult = await approveExecution({
        executionId: runResult.value.executionId,
        userId: "user-e2e",
        projectRoot,
        changes: diff,
        baselineHashes: runResult.value.baselineHashes,
        highRiskConfirmed: false,
        ports: { filePort, storagePort },
      });

      expect(approveResult.ok).toBe(true);
      if (!approveResult.ok) return;
      expect(approveResult.value.applied).toBe(true);

      const updatedApp = await fs.readFile(path.join(projectRoot, "src", "app.ts"), "utf8");
      const createdFeature = await fs.readFile(path.join(projectRoot, "src", "feature.ts"), "utf8");
      const untouchedEnv = await fs.readFile(path.join(projectRoot, ".env"), "utf8");

      expect(updatedApp).toBe("export const version = 2;\n");
      expect(createdFeature).toBe("export const feature = true;\n");
      expect(untouchedEnv).toBe("FAKE_SECRET=do_not_copy\n");
    } finally {
      await fs.rm(tempBase, { recursive: true, force: true });
    }
  });

  it("bloqueia aplicação via Guard quando arquivo real é alterado durante a execução", async () => {
    const tempBase = await fs.mkdtemp(path.join(os.tmpdir(), "negan-mvp-conflict-"));
    const projectRoot = path.join(tempBase, "project");
    const workCopyPath = path.join(tempBase, "work");
    const sessionVolumePath = path.join(tempBase, "session");

    try {
      await fs.mkdir(path.join(projectRoot, "src"), { recursive: true });
      await fs.writeFile(path.join(projectRoot, "src", "app.ts"), "export const v = 1;\n", "utf8");

      const filePort = new NodeFileAdapter();
      const storagePort = createInMemoryStorage();
      const sandboxPort = createFakeSandbox();

      const providerPort: ProviderPort = {
        async runPrompt(request) {
          await fs.writeFile(path.join(request.workspacePath, "src", "app.ts"), "export const v = 2;\n", "utf8");
          // Simula usuário editando o projeto real enquanto o agente rodava.
          await fs.writeFile(path.join(projectRoot, "src", "app.ts"), "export const v = 99;\n", "utf8");
          return ok({ stopReason: "end_turn" });
        },
        async cancel() {
          return ok(undefined);
        },
      };

      const runResult = await runExecution({
        projectId: "proj-e2e",
        userId: "user-e2e",
        projectRoot,
        workCopyPath,
        sessionVolumePath,
        sandboxImage: "negan-sandbox:latest",
        prompt: "Atualize v para 2",
        pricing: { inputPerMillionUsd: 0.3, outputPerMillionUsd: 1.2 },
        limits: { maxTokens: 50000, maxCostUsd: 2, maxIterations: 10, maxActiveMilliseconds: 60000 },
        sandboxLimits: { cpuCount: 2, memoryMegabytes: 1024, pidsLimit: 128, timeoutMilliseconds: 60000 },
        ports: { filePort, sandboxPort, providerPort, storagePort },
      });

      expect(runResult.ok).toBe(true);
      if (!runResult.ok) return;

      const diff = await computeWorkspaceDiff(
        projectRoot,
        workCopyPath,
        runResult.value.baselineHashes,
        filePort,
      );

      const approveResult = await approveExecution({
        executionId: runResult.value.executionId,
        userId: "user-e2e",
        projectRoot,
        changes: diff,
        baselineHashes: runResult.value.baselineHashes,
        highRiskConfirmed: false,
        ports: { filePort, storagePort },
      });

      expect(approveResult.ok).toBe(true);
      if (!approveResult.ok) return;

      expect(approveResult.value.applied).toBe(false);
      expect(approveResult.value.conflictingPaths).toEqual(["src/app.ts"]);

      const hostContent = await fs.readFile(path.join(projectRoot, "src", "app.ts"), "utf8");
      expect(hostContent).toBe("export const v = 99;\n");
    } finally {
      await fs.rm(tempBase, { recursive: true, force: true });
    }
  });
});
