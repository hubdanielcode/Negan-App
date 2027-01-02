import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { FileDiffEntry, FileEntryInfo, FilePort } from "@/shared/ports";
import { validateRelativePath } from "../../domain/path-policy";

const IGNORED_WALK_DIRECTORIES = new Set([".git", "node_modules", ".next"]);

/* - Helpers de Caminho Seguro - */

async function resolveSafeTarget(
  rootPath: string,
  relativePath: string,
): Promise<Result<{ readonly rootRealPath: string; readonly normalizedPath: string; readonly fullPath: string }>> {
  const pathCheck = validateRelativePath(relativePath);

  if (!pathCheck.valid) {
    return failure(
      createAppError(
        "UNSAFE_PATH",
        "Caminho de arquivo inválido ou fora da pasta do projeto.",
        "Verifique o caminho e tente novamente.",
      ),
    );
  }

  try {
    const rootRealPath = await fs.realpath(rootPath);
    const fullPath = path.resolve(rootRealPath, pathCheck.normalizedPath);
    const rootPrefix = rootRealPath.endsWith(path.sep) ? rootRealPath : `${rootRealPath}${path.sep}`;

    if (fullPath !== rootRealPath && !fullPath.startsWith(rootPrefix)) {
      return failure(
        createAppError(
          "UNSAFE_PATH",
          "O caminho aponta para fora da pasta do projeto.",
          "Use apenas caminhos relativos dentro do projeto.",
        ),
      );
    }

    return ok({
      rootRealPath,
      normalizedPath: pathCheck.normalizedPath,
      fullPath,
    });
  } catch (error: unknown) {
    console.error("FILE_PORT_RESOLVE_PATH_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });

    return failure(
      createAppError(
        "FILE_ACCESS_ERROR",
        "Não foi possível acessar a pasta do projeto.",
        "Verifique se a pasta existe e possui permissão de leitura.",
      ),
    );
  }
}

function generateTempSuffix(): string {
  const bytes = new Uint8Array(8);

  globalThis.crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/* - Adaptador Local de Arquivos (FilePort) - */

export class NodeFileAdapter implements FilePort {
  async listEntries(rootPath: string): Promise<Result<readonly FileEntryInfo[]>> {
    try {
      const rootRealPath = await fs.realpath(rootPath);
      const collected: FileEntryInfo[] = [];

      async function walkDirectory(currentDirectory: string, relativePrefix: string): Promise<void> {
        const directoryEntries = await fs.readdir(currentDirectory, { withFileTypes: true });

        for (const entry of directoryEntries) {
          if (entry.isDirectory() && IGNORED_WALK_DIRECTORIES.has(entry.name)) {
            continue;
          }

          const relativePath = relativePrefix ? `${relativePrefix}/${entry.name}` : entry.name;
          const absolutePath = path.join(currentDirectory, entry.name);
          const isSymlink = entry.isSymbolicLink();

          if (isSymlink) {
            collected.push({
              relativePath,
              isSymlink: true,
              isDirectory: entry.isDirectory(),
              sizeBytes: 0,
            });
            continue;
          }

          if (entry.isDirectory()) {
            collected.push({
              relativePath,
              isSymlink: false,
              isDirectory: true,
              sizeBytes: 0,
            });
            await walkDirectory(absolutePath, relativePath);
            continue;
          }

          if (entry.isFile()) {
            const stats = await fs.stat(absolutePath);

            collected.push({
              relativePath,
              isSymlink: false,
              isDirectory: false,
              sizeBytes: stats.size,
            });
          }
        }
      }

      await walkDirectory(rootRealPath, "");

      return ok(collected);
    } catch (error: unknown) {
      console.error("FILE_PORT_LIST_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "FILE_LIST_ERROR",
          "Não foi possível listar os arquivos do projeto.",
          "Verifique as permissões da pasta e tente novamente.",
        ),
      );
    }
  }

  async hashFile(rootPath: string, relativePath: string): Promise<Result<string>> {
    const symlinkResult = await this.isSymlink(rootPath, relativePath);

    if (!symlinkResult.ok) {
      return symlinkResult;
    }

    if (symlinkResult.value) {
      return failure(
        createAppError(
          "SYMLINK_REJECTED",
          "Links simbólicos não são permitidos em operações do projeto.",
          "Remova o link simbólico antes de continuar.",
        ),
      );
    }

    const resolved = await resolveSafeTarget(rootPath, relativePath);

    if (!resolved.ok) {
      return resolved;
    }

    try {
      const content = await fs.readFile(resolved.value.fullPath);
      const digest = crypto.createHash("sha256").update(content).digest("hex");

      return ok(digest);
    } catch (error: unknown) {
      console.error("FILE_PORT_HASH_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "FILE_READ_ERROR",
          "Não foi possível ler o arquivo do projeto.",
          "Verifique se o arquivo existe e não está bloqueado.",
        ),
      );
    }
  }

  async exists(rootPath: string, relativePath: string): Promise<Result<boolean>> {
    const resolved = await resolveSafeTarget(rootPath, relativePath);

    if (!resolved.ok) {
      return resolved;
    }

    try {
      await fs.lstat(resolved.value.fullPath);

      return ok(true);
    } catch (error: unknown) {
      const code = typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";

      if (code === "ENOENT") {
        return ok(false);
      }

      return failure(
        createAppError(
          "FILE_STAT_ERROR",
          "Não foi possível verificar a existência do arquivo.",
          "Verifique as permissões da pasta do projeto.",
        ),
      );
    }
  }

  async isSymlink(rootPath: string, relativePath: string): Promise<Result<boolean>> {
    const resolved = await resolveSafeTarget(rootPath, relativePath);

    if (!resolved.ok) {
      return resolved;
    }

    const segments = resolved.value.normalizedPath.split("/");
    let currentPath = resolved.value.rootRealPath;

    try {
      for (const segment of segments) {
        currentPath = path.join(currentPath, segment);

        try {
          const stats = await fs.lstat(currentPath);

          if (stats.isSymbolicLink()) {
            return ok(true);
          }
        } catch (error: unknown) {
          const code = typeof error === "object" && error !== null && "code" in error
            ? String((error as { code?: unknown }).code)
            : "";

          if (code === "ENOENT") {
            return ok(false);
          }

          throw error;
        }
      }

      return ok(false);
    } catch (error: unknown) {
      console.error("FILE_PORT_SYMLINK_CHECK_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "FILE_STAT_ERROR",
          "Não foi possível validar links simbólicos na pasta do projeto.",
          "Verifique as permissões da pasta e tente novamente.",
        ),
      );
    }
  }

  async copyAllowedFiles(
    sourceRoot: string,
    targetRoot: string,
    allowedRelativePaths: readonly string[],
  ): Promise<Result<void>> {
    try {
      await fs.mkdir(targetRoot, { recursive: true });

      for (const relativePath of allowedRelativePaths) {
        const symlinkCheck = await this.isSymlink(sourceRoot, relativePath);

        if (!symlinkCheck.ok) {
          return symlinkCheck;
        }

        if (symlinkCheck.value) {
          return failure(
            createAppError(
              "SYMLINK_REJECTED",
              "Link simbólico recusado durante a cópia de trabalho.",
              "Remova links simbólicos antes de executar o agente.",
            ),
          );
        }

        const sourceResolved = await resolveSafeTarget(sourceRoot, relativePath);
        const targetResolved = await resolveSafeTarget(targetRoot, relativePath);

        if (!sourceResolved.ok) {
          return sourceResolved;
        }

        if (!targetResolved.ok) {
          return targetResolved;
        }

        await fs.mkdir(path.dirname(targetResolved.value.fullPath), { recursive: true });
        await fs.copyFile(sourceResolved.value.fullPath, targetResolved.value.fullPath);
      }

      return ok(undefined);
    } catch (error: unknown) {
      console.error("FILE_PORT_COPY_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "WORKSPACE_COPY_ERROR",
          "Não foi possível preparar a cópia isolada do projeto.",
          "Verifique espaço em disco e permissões da pasta.",
        ),
      );
    }
  }

  async applyDiffAtomically(
    projectRoot: string,
    changes: readonly FileDiffEntry[],
  ): Promise<Result<void>> {
    const backups: Array<{ readonly fullPath: string; readonly previousContent: Buffer | null }> = [];

    try {
      // Valida todos os caminhos e captura backups antes de alterar qualquer arquivo.

      const resolvedChanges: Array<{ readonly entry: FileDiffEntry; readonly fullPath: string }> = [];

      for (const entry of changes) {
        if (entry.isBinary) {
          return failure(
            createAppError(
              "BINARY_DIFF_UNSUPPORTED",
              "Arquivos binários não são suportados na aplicação automática de diff.",
              "Aplique ou remova arquivos binários manualmente.",
            ),
          );
        }

        const symlinkCheck = await this.isSymlink(projectRoot, entry.relativePath);

        if (!symlinkCheck.ok) {
          return symlinkCheck;
        }

        if (symlinkCheck.value) {
          return failure(
            createAppError(
              "SYMLINK_REJECTED",
              "Aplicação bloqueada: caminho contém link simbólico.",
              "Remova o link simbólico antes de aplicar o diff.",
            ),
          );
        }

        const resolved = await resolveSafeTarget(projectRoot, entry.relativePath);

        if (!resolved.ok) {
          return resolved;
        }

        resolvedChanges.push({ entry, fullPath: resolved.value.fullPath });
      }

      for (const { entry, fullPath } of resolvedChanges) {
        let previousContent: Buffer | null = null;

        try {
          previousContent = await fs.readFile(fullPath);
        } catch (error: unknown) {
          const code = typeof error === "object" && error !== null && "code" in error
            ? String((error as { code?: unknown }).code)
            : "";

          if (code !== "ENOENT") {
            throw error;
          }
        }

        backups.push({ fullPath, previousContent });

        if (entry.kind === "deleted") {
          if (previousContent !== null) {
            await fs.unlink(fullPath);
          }

          continue;
        }

        await fs.mkdir(path.dirname(fullPath), { recursive: true });

        const temporaryPath = `${fullPath}.negan-tmp-${generateTempSuffix()}`;
        await fs.writeFile(temporaryPath, entry.newContent ?? "", "utf8");
        await fs.rename(temporaryPath, fullPath);
      }

      return ok(undefined);
    } catch (error: unknown) {
      // Falha fechada: tenta restaurar todos os arquivos tocados antes do erro.

      for (const backup of backups.reverse()) {
        try {
          if (backup.previousContent === null) {
            await fs.rm(backup.fullPath, { force: true });
          } else {
            await fs.mkdir(path.dirname(backup.fullPath), { recursive: true });
            await fs.writeFile(backup.fullPath, backup.previousContent);
          }
        } catch {
          // Segue restaurando os demais arquivos em melhor esforço.
        }
      }

      console.error("FILE_PORT_APPLY_DIFF_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "APPLY_DIFF_ERROR",
          "Falha ao aplicar o diff no projeto. As alterações foram revertidas.",
          "Verifique se algum arquivo está bloqueado por outro programa e tente novamente.",
        ),
      );
    }
  }
}
