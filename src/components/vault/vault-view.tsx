"use client";

import { useEffect, useState } from "react";
import { getVaultStatusAction } from "@/modules/vault/presentation/actions/get-vault-status-action";
import { removeVaultCredentialAction } from "@/modules/vault/presentation/actions/remove-vault-credential-action";
import { saveVaultCredentialAction } from "@/modules/vault/presentation/actions/save-vault-credential-action";

/* - Tela do Cofre de Credenciais (Vault) - */

export function VaultView({ connected, onToggle }: { connected: boolean; onToggle: (next: boolean) => void }) {
  const [secretInput, setSecretInput] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await getVaultStatusAction();
      if (active && result.ok) {
        onToggle(result.value.connected);
      }
    })();
    return () => {
      active = false;
    };
  }, [onToggle]);

  async function handleSaveSecret() {
    if (!secretInput.trim()) return;
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const result = await saveVaultCredentialAction({ secret: secretInput.trim() });
    setBusy(false);

    if (!result.ok) {
      setErrorMessage(`[${result.error.code}] ${result.error.cause}`);
      return;
    }

    onToggle(result.value.connected);
    setSecretInput("");
    setShowInput(false);
    setStatusMessage("Credencial salva no Credential Manager do Windows.");
  }

  async function handleRemove() {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const result = await removeVaultCredentialAction();
    setBusy(false);

    if (!result.ok) {
      setErrorMessage(`[${result.error.code}] ${result.error.cause}`);
      return;
    }

    onToggle(false);
    setStatusMessage("Credencial removida do Cofre local.");
  }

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
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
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
                  disabled={busy}
                  onClick={() => setShowInput((prev) => !prev)}
                >
                  {connected ? "Substituir credencial" : "Conectar credencial"}
                </button>

                <button
                  className="button button-danger button-small"
                  type="button"
                  disabled={busy || !connected}
                  onClick={() => void handleRemove()}
                >
                  Remover
                </button>
              </div>
            </div>

            {showInput && (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="password"
                  className="input"
                  placeholder="Cole o token/sessão do agy (nunca é exibido após salvar)"
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                />
                <button
                  className="button button-primary button-small"
                  type="button"
                  disabled={busy || !secretInput.trim()}
                  onClick={() => void handleSaveSecret()}
                >
                  {busy ? "Salvando..." : "Salvar no Cofre"}
                </button>
              </div>
            )}

            {statusMessage && <div className="alert alert-success">{statusMessage}</div>}
            {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
