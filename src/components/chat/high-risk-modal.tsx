"use client";

/* - Modal de Confirmação de Alto Risco - */

interface HighRiskModalProps {
  highRiskPaths?: readonly string[];
  onCancel: () => void;
  onConfirm: () => void;
}

export function HighRiskModal({ highRiskPaths = ["package.json"], onCancel, onConfirm }: HighRiskModalProps) {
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
            O diff altera{" "}
            <span className="mono">{highRiskPaths.join(", ")}</span>. Após aprovado, esses arquivos podem afetar scripts, dependências ou ambiente fora do
            contêiner na sua máquina.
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
