import type { Result } from "@/shared/errors";

/* - Tipos de Arquivo e Diff - */

export interface FileEntryInfo {
  readonly relativePath: string;
  readonly isSymlink: boolean;
  readonly isDirectory: boolean;
  readonly sizeBytes: number;
}

export type FileChangeKind = "created" | "modified" | "deleted";

export interface FileDiffEntry {
  readonly relativePath: string;
  readonly kind: FileChangeKind;
  readonly oldContent: string | null;
  readonly newContent: string | null;
  readonly isBinary: boolean;

  // Mudança para executável exige destaque de alto risco antes da aprovação.

  readonly isExecutable?: boolean;
}

/* - Porta de Arquivos - */

// Desacopla Guard e Core de node:fs para permitir testes determinísticos sem tocar o disco real.

export interface FilePort {
  listEntries(rootPath: string): Promise<Result<readonly FileEntryInfo[]>>;

  // Base para detectar se o usuário editou o arquivo no host enquanto o agente rodava no contêiner.

  hashFile(rootPath: string, relativePath: string): Promise<Result<string>>;
  exists(rootPath: string, relativePath: string): Promise<Result<boolean>>;

  // Necessário para o Guard recusar symlinks que apontem para fora da pasta do projeto.

  isSymlink(rootPath: string, relativePath: string): Promise<Result<boolean>>;

  // Garante que apenas arquivos filtrados pelo Guard entrem na cópia do contêiner (sem .env/.git).

  copyAllowedFiles(sourceRoot: string, targetRoot: string, allowedRelativePaths: readonly string[]): Promise<Result<void>>;

  // Aplicação atômica impede projeto pela metade caso ocorra falha de I/O no meio do diff.

  applyDiffAtomically(projectRoot: string, changes: readonly FileDiffEntry[]): Promise<Result<void>>;
}
