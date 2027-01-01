import type { EditorPort, EditorStatus } from "@/shared/ports";

/* - Serviço do Editor - */

// Garante que uma falha no Editor Host nunca bloqueie o fluxo principal de tarefas e aprovação.

export async function getSafeEditorStatus(editorPort: EditorPort): Promise<EditorStatus> {
  try {
    return await editorPort.getStatus();
  } catch {
    return { available: false };
  }
}
