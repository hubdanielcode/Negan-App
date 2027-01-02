"use client";

import { useEffect, useRef } from "react";
import type { EditorState } from "@/types/ui";

/* - Visualização do Editor Embutido - */

export function CodeView({ editorState, onChangeState }: { editorState: EditorState; onChangeState: (state: EditorState) => void }) {
  const editorContainerReference = useRef<HTMLDivElement | null>(null);
  const isDesktopHost = typeof window !== "undefined" && Boolean(window.neganDesktop);

  useEffect(() => {
    const desktopBridge = window.neganDesktop;
    const containerElement = editorContainerReference.current;

    if (!desktopBridge || !containerElement) {
      return;
    }

    let cancelled = false;

    async function syncEditorBounds() {
      if (!desktopBridge || !containerElement || cancelled) {
        return;
      }

      const rectangle = containerElement.getBoundingClientRect();

      if (rectangle.width <= 0 || rectangle.height <= 0) {
        return;
      }

      try {
        const result = await desktopBridge.showEditor({
          x: Math.round(rectangle.left),
          y: Math.round(rectangle.top),
          width: Math.round(rectangle.width),
          height: Math.round(rectangle.height),
        });

        if (!cancelled) {
          onChangeState(result.available ? "ready" : "unavailable");
        }
      } catch {
        if (!cancelled) {
          onChangeState("unavailable");
        }
      }
    }

    onChangeState("loading");
    void syncEditorBounds();

    const resizeObserver = new ResizeObserver(() => {
      void syncEditorBounds();
    });

    resizeObserver.observe(containerElement);

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      void desktopBridge.hideEditor();
    };
  }, [onChangeState]);

  return (
    <section className="view-container">
      <div className="vscode-shell">
        <div className="vscode-banner">
          <div>
            <strong>Editor embutido (openvscode-server · WebContentsView)</strong>
            <span style={{ marginLeft: 10, color: "var(--text-muted)" }}>Tema e fonte sincronizados do VS Code local</span>
          </div>

          {!isDesktopHost && (
            <div style={{ display: "flex", gap: 6 }}>
              <button
                className="button button-small"
                type="button"
                onClick={() => onChangeState("ready")}
              >
                Disponível
              </button>
              <button
                className="button button-small"
                type="button"
                onClick={() => onChangeState("loading")}
              >
                Carregando
              </button>
              <button
                className="button button-small"
                type="button"
                onClick={() => onChangeState("unavailable")}
              >
                Indisponível
              </button>
            </div>
          )}
        </div>

        <div
          ref={editorContainerReference}
          style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}
        >
          {editorState === "ready" && isDesktopHost && (
            <div className="coming-soon">
              <h2>Editor ativo na WebContentsView</h2>

              <p>O openvscode-server local está renderizado diretamente sobre esta área em 127.0.0.1.</p>
            </div>
          )}

          {editorState === "ready" && !isDesktopHost && (
            <div className="vscode-body">
              <div className="vscode-explorer">
                <div style={{ fontSize: 11, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8 }}>NEGAN-APP</div>

                <div className="vscode-tree-item active">src/core/auth-schema.ts</div>
                <div className="vscode-tree-item">src/core/auth-schema.test.ts</div>
                <div className="vscode-tree-item">src/guard/file-guard.ts</div>
                <div className="vscode-tree-item">package.json</div>
              </div>

              <div className="vscode-editor-column">
                <div className="vscode-tabs">
                  <div className="vscode-tab active">auth-schema.ts</div>
                  <div className="vscode-tab">package.json</div>
                </div>

                <pre className="vscode-code">{`import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(12, "Mínimo de 12 caracteres").max(72),
});

export type LoginInput = z.infer<typeof loginSchema>;`}</pre>

                <div className="vscode-terminal">
                  <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>TERMINAL INTEGRADO (127.0.0.1)</div>
                  <div>$ npm test</div>
                  <div style={{ color: "#4ade80" }}>src/core/auth-schema.test.ts (3 tests) 14ms</div>
                </div>
              </div>
            </div>
          )}

          {editorState === "loading" && (
            <div className="coming-soon">
              <h2>Carregando editor...</h2>

              <p>Iniciando openvscode-server local em 127.0.0.1 com as suas configurações e extensões Open VSX.</p>
            </div>
          )}

          {editorState === "unavailable" && (
            <div className="coming-soon">
              <h2>Editor indisponível</h2>

              <p>
                <strong>EDITOR_UNAVAILABLE:</strong> O processo do openvscode-server encerrou inesperadamente. O fluxo de Chat e aprovação de diff
                continua funcionando normalmente.
              </p>

              <button
                className="button button-primary button-small"
                type="button"
                onClick={() => onChangeState("ready")}
              >
                Reiniciar editor
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
