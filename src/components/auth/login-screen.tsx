"use client";

import { useState } from "react";

/* - Tipos - */

interface LoginScreenProps {
  onSuccess: () => void;
}

/* - Tela de Autenticação - */

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [loginError, setLoginError] = useState(false);

  const [passwordInput, setPasswordInput] = useState("");

  return (
    <section
      className="login-shell"
      aria-label="Autenticação"
    >
      <div className="login-card">
        <div className="login-brand">
          <img
            src="/logo/negan-logo.webp"
            alt="Logo do Negan"
            className="login-logo"
          />

          <h1>Negan</h1>

          <p>Ambiente pessoal de engenharia com agente isolado, revisão de diff e controle de custo.</p>
        </div>

        {loginError && (
          <div
            className="alert alert-error"
            role="alert"
            style={{ marginBottom: 14 }}
          >
            <span>Não foi possível entrar. Verifique suas credenciais ou tente novamente com o Google.</span>
          </div>
        )}

        <button
          className="btn btn-primary btn-block"
          type="button"
          onClick={() => {
            setLoginError(false);
            onSuccess();
          }}
        >
          Entrar com o Google
        </button>

        <div className="divider-text">ou entre com email e senha</div>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (passwordInput.length < 12) {
              setLoginError(true);
              return;
            }

            setLoginError(false);
            onSuccess();
          }}
        >
          <div className="field">
            <label htmlFor="login-email">Email</label>

            <input
              id="login-email"
              className="input"
              type="email"
              placeholder="voce@exemplo.com"
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Senha</label>

            <input
              id="login-password"
              className="input"
              type="password"
              placeholder="Mínimo de 12 caracteres"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
            <button
              className="btn btn-block"
              type="submit"
            >
              Entrar com email e senha
            </button>

            <button
              className="btn btn-ghost btn-sm"
              type="button"
              onClick={() => setLoginError(true)}
            >
              Simular falha de login (AUTH_FAILED)
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
