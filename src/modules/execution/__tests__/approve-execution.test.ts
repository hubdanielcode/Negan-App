import { describe, expect, it } from "vitest";
import { ok, type Result } from "@/shared/errors";
import type {
  ExecutionEventInput,
  ExecutionStatus,
  ExecutionSummary,
  FileDiffEntry,
  FilePort,
  StoragePort,
} from "@/shared/ports";
import { approveExecution, rejectExecution } from "../application/approve-execution";

function createFakeFilePort(currentHashes: Record<string, string>) {
  let appliedCount = 0;

  const filePort: FilePort = {
    async listEntries() {
      return ok([]);
    },
    async hashFile(_root, relativePath) {
      return ok(currentHashes[relativePath] ?? "missing");
    },
    async exists(_root, relativePath) {
      return ok(Boolean(currentHashes[relativePath]));
    },
    async isSymlink() {
      return ok(false);
    },
    async copyAllowedFiles() {
      return ok(undefined);
    },
    async applyDiffAtomically() {
      appliedCount += 1;
      return ok(undefined);
    },
  };

  return { filePort, getAppliedCount: () => appliedCount };
}

function createFakeStorage() {
  const statuses: ExecutionStatus[] = [];
  const events: ExecutionEventInput[] = [];

  const storagePort: StoragePort = {
    async createExecution(input): Promise<Result<ExecutionSummary>> {
      return ok({
        id: "exec-1",
        projectId: input.projectId,
        userId: input.userId,
        status: "AWAITING_APPROVAL",
        totalTokens: null,
        costUsd: null,
        stopReason: null,
        createdAt: new Date("2027-01-01T00:00:00Z"),
      });
    },
    async updateExecutionStatus(input) {
      statuses.push(input.status);
      return ok(undefined);
    },
    async appendEvent(event) {
      events.push(event);
      return ok(undefined);
    },
  };

  return { storagePort, statuses, events };
}

describe("approveExecution e rejectExecution (Guard + Alto Risco)", () => {
  it("aplica diff atomicamente e marca COMPLETED no caminho feliz", async () => {
    const { filePort, getAppliedCount } = createFakeFilePort({ "src/app.ts": "hash-1" });
    const storage = createFakeStorage();
    const changes: FileDiffEntry[] = [
      {
        relativePath: "src/app.ts",
        kind: "modified",
        oldContent: "a",
        newContent: "b",
        isBinary: false,
      },
    ];

    const result = await approveExecution({
      executionId: "exec-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      changes,
      baselineHashes: new Map([["src/app.ts", "hash-1"]]),
      highRiskConfirmed: false,
      ports: { filePort, storagePort: storage.storagePort },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.applied).toBe(true);
    expect(getAppliedCount()).toBe(1);
    expect(storage.statuses).toEqual(["APPLYING", "COMPLETED"]);
  });

  it("exige segunda confirmação para arquivos de alto risco como package.json", async () => {
    const { filePort, getAppliedCount } = createFakeFilePort({ "package.json": "hash-pkg" });
    const storage = createFakeStorage();
    const changes: FileDiffEntry[] = [
      {
        relativePath: "package.json",
        kind: "modified",
        oldContent: "{}",
        newContent: "{\"scripts\":{}}",
        isBinary: false,
      },
    ];

    const denied = await approveExecution({
      executionId: "exec-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      changes,
      baselineHashes: new Map([["package.json", "hash-pkg"]]),
      highRiskConfirmed: false,
      ports: { filePort, storagePort: storage.storagePort },
    });

    expect(denied.ok).toBe(false);
    if (denied.ok) return;

    expect(denied.error.code).toBe("HIGH_RISK_CONFIRMATION_REQUIRED");
    expect(getAppliedCount()).toBe(0);
  });

  it("bloqueia aplicação via Guard quando arquivo real mudou durante a execução", async () => {
    const { filePort, getAppliedCount } = createFakeFilePort({ "src/app.ts": "hash-MODIFIED-BY-USER" });
    const storage = createFakeStorage();
    const changes: FileDiffEntry[] = [
      {
        relativePath: "src/app.ts",
        kind: "modified",
        oldContent: "a",
        newContent: "b",
        isBinary: false,
      },
    ];

    const result = await approveExecution({
      executionId: "exec-1",
      userId: "user-1",
      projectRoot: "C:\\repo",
      changes,
      baselineHashes: new Map([["src/app.ts", "hash-ORIGINAL"]]),
      highRiskConfirmed: false,
      ports: { filePort, storagePort: storage.storagePort },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.applied).toBe(false);
    expect(result.value.conflictingPaths).toEqual(["src/app.ts"]);
    expect(getAppliedCount()).toBe(0);
  });

  it("redige comentário ao rejeitar execução e marca REJECTED", async () => {
    const storage = createFakeStorage();

    const result = await rejectExecution({
      executionId: "exec-1",
      userId: "user-1",
      comment: "Não usar AIzaSyDummySecretValue1234567890 aqui",
      sequenceNumber: 10,
      storagePort: storage.storagePort,
    });

    expect(result.ok).toBe(true);
    expect(storage.events[0]?.redactedPayload).not.toContain("AIzaSyDummySecretValue1234567890");
    expect(storage.statuses).toEqual(["REJECTED"]);
  });
});
