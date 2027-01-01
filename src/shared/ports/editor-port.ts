import type { Result } from "@/shared/errors";

/* - Tipos do Editor - */

export interface EditorStatus {
  readonly available: boolean;
  readonly url?: string;
}

/* - Porta do Editor - */

// Isolada para que pedir tarefa, revisar diff e aprovar/aplicar funcionem mesmo se o editor cair.
export interface EditorPort {
  getStatus(): Promise<EditorStatus>;

  // Necessário para avisar antes de aplicar um diff sobre arquivo com Ctrl+S pendente no editor.
  getUnsavedFiles(projectRoot: string): Promise<Result<readonly string[]>>;

  openFile(relativePath: string): Promise<Result<void>>;

  openDiff(relativePath: string): Promise<Result<void>>;
}
