"use client";

/* - Modal de Confirmação de Alto Risco - */

export function HighRiskModal({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-card">
        <h3>Confirmar arquivo de alto risco</h3>

        <div className="alert alert-error">
          <span>
            O diff altera <span className="mono">package.json</span> (scripts de execução). Após aprovado, esse arquivo rodará fora do contêiner na
            sua máquina.
          </span>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
          Tem certeza de que revisou as alterações e deseja aplicar todo o diff no projeto real?
        </p>

        <div className="modal-actions">
          <button
            className="button"
            type="button"
            onClick={onCancel}
          >
            Cancelar
          </button>

          <button
            className="button button-success"
            type="button"
            onClick={onConfirm}
          >
            Confirmar e aplicar tudo
          </button>
        </div>
      </div>
    </div>
  );
}
