"use client";

import { useState } from "react";
import { completeGoogleLoopbackAction } from "@/modules/auth/presentation/actions/complete-google-loopback-action";
import { loginWithCredentialsAction } from "@/modules/auth/presentation/actions/login-with-credentials-action";

/* - Tipos - */

interface LoginScreenProps {
  googleOAuthEnabled: boolean;
  onSuccess: () => void;
}

/* - Tela de Autenticação - */

export function LoginScreen({ googleOAuthEnabled, onSuccess }: LoginScreenProps) {
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState(false);

  async function handleCredentialsSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setLoginError(false);

    try {
      const result = await loginWithCredentialsAction({
        email: emailInput,
        password: passwordInput,
      });

      if (!result.ok) {
        setLoginError(true);
        return;
      }

      onSuccess();
    } catch {
      setLoginError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    if (!googleOAuthEnabled || isSubmitting) {
      setLoginError(true);
      return;
    }

    setLoginError(false);

    if (window.neganDesktop?.startGoogleOAuth) {
      setIsSubmitting(true);

      try {
        const oauthResult = await window.neganDesktop.startGoogleOAuth();

        if (!oauthResult.ok || !oauthResult.code || !oauthResult.codeVerifier || !oauthResult.redirectUri) {
          setLoginError(true);
          return;
        }

        const sessionResult = await completeGoogleLoopbackAction({
          code: oauthResult.code,
          codeVerifier: oauthResult.codeVerifier,
          redirectUri: oauthResult.redirectUri,
        });

        if (!sessionResult.ok) {
          setLoginError(true);
          return;
        }

        onSuccess();
      } catch {
        setLoginError(true);
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    window.location.assign("/api/auth/google-start");
  }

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
          className="button button-primary button-block"
          type="button"
          disabled={isSubmitting}
          onClick={handleGoogleLogin}
        >
          Entrar com o Google
        </button>

        <div className="divider-text">ou entre com email e senha</div>

        <form onSubmit={handleCredentialsSubmit}>
          <div className="field">
            <label htmlFor="login-email">Email</label>

            <input
              id="login-email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={emailInput}
              onChange={(event) => setEmailInput(event.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Senha</label>

            <input
              id="login-password"
              className="input"
              type="password"
              autoComplete="current-password"
              placeholder="Mínimo de 12 caracteres"
              value={passwordInput}
              onChange={(event) => setPasswordInput(event.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
            <button
              className="button button-block"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Entrando..." : "Entrar com email e senha"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
