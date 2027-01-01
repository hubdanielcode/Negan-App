"use client";

/* - Tela do Cofre de Credenciais (Vault) - */

export function VaultView({ connected, onToggle }: { connected: boolean; onToggle: (next: boolean) => void }) {
  return (
    <section className="view-container">
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-header">
            <div>
              <h1>Vault — Credenciais do Agente</h1>

              <p>Credenciais guardadas exclusivamente no Credential Manager do Windows.</p>
            </div>
          </div>

          <div
            className="panel-card"
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <strong style={{ fontSize: 15 }}>Antigravity (agy via ACP)</strong>

                <span className={`badge ${connected ? "badge-green" : "badge-red"}`}>{connected ? "Conectado" : "Desconectado"}</span>
              </div>

              <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)" }}>
                Sessão cifrada armazenada no Cofre local. Usada apenas dentro do contêiner isolado.
              </p>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="button button-small"
                type="button"
                onClick={() => onToggle(true)}
              >
                Substituir credencial
              </button>

              <button
                className="button button-danger button-small"
                type="button"
                onClick={() => onToggle(false)}
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
