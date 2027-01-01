import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { FileDiffEntry, FilePort } from "@/shared/ports";
import { validateRelativePath } from "../domain/path-policy";

/* - Tipos de Decisão do Guard - */

export interface ApplyGuardRequest {
  readonly projectRoot: string;
  readonly changes: readonly FileDiffEntry[];
  readonly baselineHashes: ReadonlyMap<string, string>;
  readonly filePort: FilePort;
}

export interface ApplyGuardApproval {
  readonly approved: true;
  readonly verifiedPaths: readonly string[];
}

export interface ApplyGuardDenial {
  readonly approved: false;
  readonly conflictingPaths: readonly string[];
  readonly rejectedPaths: readonly string[];
  readonly reason: string;
}

export type ApplyGuardDecision = ApplyGuardApproval | ApplyGuardDenial;

/* - Verificação Pré-Aplicação (Falha Fechada) - */

// Confere cada arquivo tocado pelo diff antes de gravar no projeto real (RF09, RF10, RN01).

export async function verifyDiffBeforeApply(
  request: ApplyGuardRequest,
): Promise<Result<ApplyGuardDecision>> {
  try {
    if (request.changes.length === 0) {
      return ok({
        approved: false,
        conflictingPaths: [],
        rejectedPaths: [],
        reason: "EMPTY_DIFF",
      });
    }

    const conflictingPaths: string[] = [];
    const rejectedPaths: string[] = [];
    const verifiedPaths: string[] = [];

    for (const change of request.changes) {
      const pathCheck = validateRelativePath(change.relativePath);

      if (!pathCheck.valid) {
        rejectedPaths.push(change.relativePath);
        continue;
      }

      const normalized = pathCheck.normalizedPath;
      const symlinkCheck = await request.filePort.isSymlink(request.projectRoot, normalized);

      if (!symlinkCheck.ok) {
        return failure(
          createAppError(
            "GUARD_VERIFICATION_FAILED",
            "Não foi possível verificar a integridade dos arquivos do projeto.",
            "Verifique as permissões da pasta do projeto e tente novamente.",
          ),
        );
      }

      if (symlinkCheck.value) {
        rejectedPaths.push(normalized);
        continue;
      }

      if (change.kind === "created") {
        const existsResult = await request.filePort.exists(request.projectRoot, normalized);

        if (!existsResult.ok) {
          return failure(
            createAppError(
              "GUARD_VERIFICATION_FAILED",
              "Não foi possível verificar a integridade dos arquivos do projeto.",
              "Verifique as permissões da pasta do projeto e tente novamente.",
            ),
          );
        }

        if (existsResult.value) {
          conflictingPaths.push(normalized);
          continue;
        }

        verifiedPaths.push(normalized);
        continue;
      }

      const expectedHash = request.baselineHashes.get(normalized);

      if (!expectedHash) {
        conflictingPaths.push(normalized);
        continue;
      }

      const currentHashResult = await request.filePort.hashFile(request.projectRoot, normalized);

      if (!currentHashResult.ok || currentHashResult.value !== expectedHash) {
        conflictingPaths.push(normalized);
        continue;
      }

      verifiedPaths.push(normalized);
    }

    if (rejectedPaths.length > 0 || conflictingPaths.length > 0) {
      return ok({
        approved: false,
        conflictingPaths,
        rejectedPaths,
        reason: rejectedPaths.length > 0 ? "UNSAFE_PATH" : "FILE_CHANGED",
      });
    }

    return ok({
      approved: true,
      verifiedPaths,
    });
  } catch {
    return failure(
      createAppError(
        "GUARD_VERIFICATION_FAILED",
        "Falha inesperada na verificação de segurança antes de aplicar.",
        "Nenhuma alteração foi aplicada. Tente executar a verificação novamente.",
      ),
    );
  }
}
