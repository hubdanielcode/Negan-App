"use client";

/* - Modal de Seleção de Projeto - */

export function ProjectModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-card">
        <h3>Abrir projeto</h3>

        <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)" }}>Selecione um projeto recente ou escolha uma pasta local.</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            className="button"
            type="button"
            style={{ justifyContent: "space-between" }}
            onClick={onClose}
          >
            <span>negan-app</span>
            <span
              className="mono"
              style={{ fontSize: 11, color: "var(--text-muted)" }}
            >
              C:\Projetos\Negan
            </span>
          </button>

          <button
            className="button"
            type="button"
            style={{ justifyContent: "space-between" }}
            onClick={onClose}
          >
            <span>api-pagamentos</span>
            <span
              className="mono"
              style={{ fontSize: 11, color: "var(--text-muted)" }}
            >
              C:\Projetos\api-pagamentos
            </span>
          </button>
        </div>

        <div className="modal-actions">
          <button
            className="button"
            type="button"
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
