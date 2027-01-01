import { describe, expect, it } from "vitest";
import { createAppError, failure, ok } from "@/shared/errors";
import type { FileDiffEntry, FilePort } from "@/shared/ports";
import { verifyDiffBeforeApply } from "../application/apply-guard";

function createFakeFilePort(overrides: Partial<FilePort> = {}): FilePort {
  return {
    listEntries: async () => ok([]),
    hashFile: async () => ok("hash-1"),
    exists: async () => ok(false),
    isSymlink: async () => ok(false),
    copyAllowedFiles: async () => ok(undefined),
    applyDiffAtomically: async () => ok(undefined),
    ...overrides,
  };
}

describe("Guard apply-guard (RF09, RF10, RN01)", () => {
  it("approves when created files do not exist and modified/deleted hashes match baseline", async () => {
    const changes: FileDiffEntry[] = [
      {
        relativePath: "src/new.ts",
        kind: "created",
        oldContent: null,
        newContent: "export const a = 1;",
        isBinary: false,
      },
      {
        relativePath: "src/existing.ts",
        kind: "modified",
        oldContent: "old",
        newContent: "new",
        isBinary: false,
      },
    ];

    const result = await verifyDiffBeforeApply({
      projectRoot: "C:/fake-project",
      changes,
      baselineHashes: new Map([["src/existing.ts", "hash-1"]]),
      filePort: createFakeFilePort(),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.approved).toBe(true);
      if (result.value.approved) {
        expect(result.value.verifiedPaths).toEqual(["src/new.ts", "src/existing.ts"]);
      }
    }
  });

  it("denies when a modified file hash changed after the copy was taken (FILE_CHANGED)", async () => {
    const changes: FileDiffEntry[] = [
      {
        relativePath: "src/existing.ts",
        kind: "modified",
        oldContent: "old",
        newContent: "new",
        isBinary: false,
      },
    ];

    const result = await verifyDiffBeforeApply({
      projectRoot: "C:/fake-project",
      changes,
      baselineHashes: new Map([["src/existing.ts", "hash-1"]]),
      filePort: createFakeFilePort({
        hashFile: async () => ok("hash-modified-by-user"),
      }),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.approved).toBe(false);
      if (!result.value.approved) {
        expect(result.value.reason).toBe("FILE_CHANGED");
        expect(result.value.conflictingPaths).toEqual(["src/existing.ts"]);
      }
    }
  });

  it("denies when a created file already exists in the real project", async () => {
    const changes: FileDiffEntry[] = [
      {
        relativePath: "src/new.ts",
        kind: "created",
        oldContent: null,
        newContent: "x",
        isBinary: false,
      },
    ];

    const result = await verifyDiffBeforeApply({
      projectRoot: "C:/fake-project",
      changes,
      baselineHashes: new Map(),
      filePort: createFakeFilePort({ exists: async () => ok(true) }),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.approved).toBe(false);
      if (!result.value.approved) {
        expect(result.value.conflictingPaths).toEqual(["src/new.ts"]);
      }
    }
  });

  it("rejects symlinks and path traversal in diff entries", async () => {
    const changes: FileDiffEntry[] = [
      {
        relativePath: "../escape.ts",
        kind: "created",
        oldContent: null,
        newContent: "x",
        isBinary: false,
      },
      {
        relativePath: "src/symlink.ts",
        kind: "modified",
        oldContent: "a",
        newContent: "b",
        isBinary: false,
      },
    ];

    const result = await verifyDiffBeforeApply({
      projectRoot: "C:/fake-project",
      changes,
      baselineHashes: new Map([["src/symlink.ts", "hash-1"]]),
      filePort: createFakeFilePort({
        isSymlink: async (_root, relativePath) => ok(relativePath === "src/symlink.ts"),
      }),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.approved).toBe(false);
      if (!result.value.approved) {
        expect(result.value.reason).toBe("UNSAFE_PATH");
        expect(result.value.rejectedPaths).toEqual(["../escape.ts", "src/symlink.ts"]);
      }
    }
  });

  it("fails closed when FilePort returns an error or throws an unexpected exception", async () => {
    const changes: FileDiffEntry[] = [
      {
        relativePath: "src/a.ts",
        kind: "modified",
        oldContent: "a",
        newContent: "b",
        isBinary: false,
      },
    ];

    const portErrorResult = await verifyDiffBeforeApply({
      projectRoot: "C:/fake-project",
      changes,
      baselineHashes: new Map([["src/a.ts", "hash-1"]]),
      filePort: createFakeFilePort({
        isSymlink: async () =>
          failure(createAppError("FILE_SYSTEM_ERROR", "Falha de disco", "Tente novamente")),
      }),
    });
    expect(portErrorResult.ok).toBe(false);

    const thrownResult = await verifyDiffBeforeApply({
      projectRoot: "C:/fake-project",
      changes,
      baselineHashes: new Map([["src/a.ts", "hash-1"]]),
      filePort: createFakeFilePort({
        isSymlink: async () => {
          throw new Error("unexpected I/O crash");
        },
      }),
    });
    expect(thrownResult.ok).toBe(false);
    if (!thrownResult.ok) {
      expect(thrownResult.error.code).toBe("GUARD_VERIFICATION_FAILED");
    }
  });
});
