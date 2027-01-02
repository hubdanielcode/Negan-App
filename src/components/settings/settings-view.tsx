"use client";

import { useEffect, useState } from "react";
import { getSettingsAction } from "@/modules/execution/presentation/actions/get-settings-action";
import { saveSensitivePatternsAction } from "@/modules/execution/presentation/actions/save-sensitive-patterns-action";
import { saveSettingsLimitsAction } from "@/modules/execution/presentation/actions/save-settings-limits-action";

/* - Tela de Configurações - */

export function SettingsView() {
  const [agentName, setAgentName] = useState("Negan Coder");
  const [maxTokens, setMaxTokens] = useState("100000");
  const [sensitivePatterns, setSensitivePatterns] = useState(".env\n.env.*\n**/*.pem\n**/*.key\nsecrets/**");
  const [savingLimits, setSavingLimits] = useState(false);
  const [savingPatterns, setSavingPatterns] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await getSettingsAction();
      if (!active || !result.ok) return;
      setAgentName(result.value.agentName);
      setMaxTokens(String(result.value.maxTokens));
      setSensitivePatterns(result.value.sensitivePatterns);
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveLimits() {
    setSavingLimits(true);
    setFeedback(null);
    setErrorMessage(null);
    const parsedMax = Number.parseInt(maxTokens, 10);
    const result = await saveSettingsLimitsAction({
      agentName,
      maxTokens: Number.isFinite(parsedMax) ? parsedMax : 100_000,
    });
    setSavingLimits(false);

    if (!result.ok) {
      setErrorMessage(`[${result.error.code}] ${result.error.cause}`);
      return;
    }

    setFeedback("Limites do agente salvos no banco.");
  }

  async function handleSavePatterns() {
    setSavingPatterns(true);
    setFeedback(null);
    setErrorMessage(null);
    const result = await saveSensitivePatternsAction({ patterns: sensitivePatterns });
    setSavingPatterns(false);

    if (!result.ok) {
      setErrorMessage(`[${result.error.code}] ${result.error.cause}`);
      return;
    }

    setFeedback("Lista de arquivos sensíveis atualizada.");
  }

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

          {feedback && <div className="alert alert-success">{feedback}</div>}
          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

          <div className="settings-grid">
            <div className="panel-card">
              <h3>Agente e Limites</h3>

              <p className="panel-card-subtitle">Limites rígidos aplicados por execução (RF05, RF12, RF13).</p>

              <div className="field">
                <label htmlFor="configuration-agent-name">Nome do agente</label>
                <input
                  id="configuration-agent-name"
                  className="input"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="configuration-max-tokens">Limite de tokens por execução</label>
                <input
                  id="configuration-max-tokens"
                  className="input mono"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(e.target.value)}
                />
              </div>

              <button
                className="button button-primary button-small"
                type="button"
                disabled={savingLimits}
                onClick={() => void handleSaveLimits()}
              >
                {savingLimits ? "Salvando..." : "Salvar limites"}
              </button>
            </div>

            <div className="panel-card">
              <h3>Arquivos Sensíveis (RF20)</h3>

              <p className="panel-card-subtitle">Excluídos automaticamente da cópia de trabalho no contêiner.</p>

              <div className="field">
                <label htmlFor="configuration-sensitive">Padrões bloqueados</label>
                <textarea
                  id="configuration-sensitive"
                  className="textarea mono"
                  rows={4}
                  value={sensitivePatterns}
                  onChange={(e) => setSensitivePatterns(e.target.value)}
                />
              </div>

              <button
                className="button button-small"
                type="button"
                disabled={savingPatterns}
                onClick={() => void handleSavePatterns()}
              >
                {savingPatterns ? "Atualizando..." : "Atualizar lista"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
