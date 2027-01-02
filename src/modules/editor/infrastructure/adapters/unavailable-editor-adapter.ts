import "server-only";
import { createAppError, failure, ok } from "@/shared/errors";
import type { EditorPort } from "@/shared/ports";

/* - Adaptador Fallback do Editor - */

function editorUnavailableError() {
  return failure(
    createAppError(
      "EDITOR_UNAVAILABLE",
      "O editor embutido não está disponível no momento.",
      "Reinicie o editor ou continue revisando o diff diretamente pelo Chat.",
    ),
  );
}

export function createUnavailableEditorAdapter(): EditorPort {
  return {
    async getStatus() {
      return { available: false };
    },

    async getUnsavedFiles() {
      return ok([]);
    },

    async openFile() {
      return editorUnavailableError();
    },

    async openDiff() {
      return editorUnavailableError();
    },
  };
}
