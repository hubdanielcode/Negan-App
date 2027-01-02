import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { validateRelativePath } from "@/modules/guard/domain/path-policy";
import type { FileDiffEntry, FilePort } from "@/shared/ports";

/* - Estado Pendente em Memória (por Usuário + Execução) - */

export interface PendingExecutionState {
  readonly executionId: string;
  readonly userId: string;
  readonly projectRoot: string;
  readonly workCopyPath: string;
  readonly baselineHashes: ReadonlyMap<string, string>;
  readonly changes: readonly FileDiffEntry[];
}

const pendingExecutions = new Map<string, PendingExecutionState>();

function makePendingKey(userId: string, executionId: string): string {
  return `${userId}:${executionId}`;
}

export function savePendingExecution(state: PendingExecutionState): void {
  pendingExecutions.set(makePendingKey(state.userId, state.executionId), state);
}

export function getPendingExecution(
  userId: string,
  executionId: string,
): PendingExecutionState | undefined {
  return pendingExecutions.get(makePendingKey(userId, executionId));
}

export function deletePendingExecution(userId: string, executionId: string): void {
  pendingExecutions.delete(makePendingKey(userId, executionId));
}

/* - Leitura Segura e Cálculo de Diff entre Projeto Real e Cópia - */

async function readSafeTextOrBinary(
  rootPath: string,
  relativePath: string,
): Promise<{ readonly content: string | null; readonly isBinary: boolean }> {
  const pathCheck = validateRelativePath(relativePath);
  if (!pathCheck.valid) {
    throw new Error("UNSAFE_PATH");
  }

  const rootRealPath = await fs.realpath(rootPath);
  const rootPrefix = rootRealPath.endsWith(path.sep) ? rootRealPath : `${rootRealPath}${path.sep}`;
  const candidatePath = path.resolve(rootRealPath, pathCheck.normalizedPath);

  if (candidatePath !== rootRealPath && !candidatePath.startsWith(rootPrefix)) {
    throw new Error("UNSAFE_PATH");
  }

  const stat = await fs.lstat(candidatePath);
  if (stat.isSymbolicLink()) {
    throw new Error("UNSAFE_SYMLINK");
  }

  const targetRealPath = await fs.realpath(candidatePath);
  if (!targetRealPath.startsWith(rootPrefix)) {
    throw new Error("UNSAFE_PATH");
  }

  const buffer = await fs.readFile(targetRealPath);

  if (buffer.includes(0)) {
    return { content: null, isBinary: true };
  }

  return { content: buffer.toString("utf8"), isBinary: false };
}

export async function computeWorkspaceDiff(
  projectRoot: string,
  workCopyPath: string,
  baselineHashes: ReadonlyMap<string, string>,
  filePort: FilePort,
): Promise<FileDiffEntry[]> {
  const changes: FileDiffEntry[] = [];
  const workEntriesResult = await filePort.listEntries(workCopyPath);
  const workFileSet = new Set<string>();

  if (workEntriesResult.ok) {
    for (const entry of workEntriesResult.value) {
      if (entry.isDirectory || entry.isSymlink) continue;
      const check = validateRelativePath(entry.relativePath);
      if (check.valid) {
        workFileSet.add(check.normalizedPath);
      }
    }
  }

  for (const [relativePath, baseHash] of baselineHashes.entries()) {
    if (!workFileSet.has(relativePath)) {
      const oldRead = await readSafeTextOrBinary(projectRoot, relativePath);
      changes.push({
        relativePath,
        kind: "deleted",
        oldContent: oldRead.content,
        newContent: null,
        isBinary: oldRead.isBinary,
      });
      continue;
    }

    const workHashResult = await filePort.hashFile(workCopyPath, relativePath);
    if (workHashResult.ok && workHashResult.value !== baseHash) {
      const [oldRead, newRead] = await Promise.all([
        readSafeTextOrBinary(projectRoot, relativePath),
        readSafeTextOrBinary(workCopyPath, relativePath),
      ]);
      changes.push({
        relativePath,
        kind: "modified",
        oldContent: oldRead.content,
        newContent: newRead.content,
        isBinary: oldRead.isBinary || newRead.isBinary,
      });
    }
  }

  for (const workPath of workFileSet) {
    if (baselineHashes.has(workPath)) continue;
    const newRead = await readSafeTextOrBinary(workCopyPath, workPath);
    changes.push({
      relativePath: workPath,
      kind: "created",
      oldContent: null,
      newContent: newRead.content,
      isBinary: newRead.isBinary,
    });
  }

  return changes;
}

export async function cleanupWorkCopyDirectory(workCopyPath: string): Promise<void> {
  try {
    await fs.rm(workCopyPath, { recursive: true, force: true });
  } catch {
    // Limpeza best-effort de pasta temporária isolada.
  }
}
