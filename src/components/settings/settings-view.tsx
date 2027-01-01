"use client";

/* - Tela de Configurações - */

export function SettingsView() {
  return (
    <section className="view-container">
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-header">
            <div>
              <h1>Configurações (Settings)</h1>
              <p>Agente, limites de segurança, arquivos sensíveis, extensões e senha de acesso.</p>
            </div>
          </div>

          <div className="settings-grid">
            <div className="panel-card">
              <h3>Agente e Limites</h3>

              <p className="panel-card-sub">Limites rígidos aplicados por execução (RF05, RF12, RF13).</p>

              <div className="field">
                <label htmlFor="cfg-agent-name">Nome do agente</label>
                <input
                  id="cfg-agent-name"
                  className="input"
                  defaultValue="Negan Coder"
                />
              </div>

              <div className="field">
                <label htmlFor="cfg-max-tokens">Limite de tokens por execução</label>
                <input
                  id="cfg-max-tokens"
                  className="input mono"
                  defaultValue="100000"
                />
              </div>

              <button
                className="btn btn-primary btn-sm"
                type="button"
              >
                Salvar limites
              </button>
            </div>

            <div className="panel-card">
              <h3>Arquivos Sensíveis (RF20)</h3>

              <p className="panel-card-sub">Excluídos automaticamente da cópia de trabalho no contêiner.</p>

              <div className="field">
                <label htmlFor="cfg-sensitive">Padrões bloqueados</label>
                <textarea
                  id="cfg-sensitive"
                  className="textarea mono"
                  rows={4}
                  defaultValue={".env\n.env.*\n**/*.pem\n**/*.key\nsecrets/**"}
                />
              </div>

              <button
                className="btn btn-sm"
                type="button"
              >
                Atualizar lista
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
