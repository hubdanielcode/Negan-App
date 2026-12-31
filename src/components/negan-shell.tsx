"use client";

import { useEffect, useState } from "react";
import { NavIcon, type NavIconName } from "./nav-icon";

type ViewId = "chat" | "codigo" | "logs" | "codeburn" | "vault" | "settings" | "soon";
type ExecutionState = "idle" | "running" | "awaiting";
type DiffDecision = "pending" | "approved" | "rejected";
type EditorState = "ready" | "loading" | "unavailable";

interface SoonItem {
  id: NavIconName;
  label: string;
  phase: "Fase 2" | "Fase 3";
}

const MVP_ITEMS: { id: Exclude<ViewId, "soon">; icon: NavIconName; label: string }[] = [
  { id: "chat", icon: "chat", label: "Chat" },
  { id: "codigo", icon: "codigo", label: "Código" },
  { id: "logs", icon: "logs", label: "Logs" },
  { id: "codeburn", icon: "codeburn", label: "Codeburn" },
  { id: "vault", icon: "vault", label: "Vault" },
  { id: "settings", icon: "settings", label: "Settings" },
];

const SOON_ITEMS: SoonItem[] = [
  { id: "subagents", label: "SubAgents", phase: "Fase 2" },
  { id: "skills", label: "Skills", phase: "Fase 2" },
  { id: "kanban", label: "Kanban", phase: "Fase 2" },
  { id: "mcp", label: "MCP Servers", phase: "Fase 2" },
  { id: "scheduler", label: "Scheduler", phase: "Fase 2" },
  { id: "canais", label: "Canais", phase: "Fase 2" },
  { id: "conhecimento", label: "Conhecimento", phase: "Fase 2" },
  { id: "pipeline", label: "Pipeline", phase: "Fase 2" },
  { id: "workflows", label: "Workflows Dinâmicos", phase: "Fase 3" },
  { id: "repositorios", label: "Repositórios", phase: "Fase 3" },
  { id: "cerebro", label: "Cérebro", phase: "Fase 3" },
];

const VIEW_TITLES: Record<Exclude<ViewId, "soon">, string> = {
  chat: "Chat",
  codigo: "Código (VS Code embutido)",
  logs: "Logs",
  codeburn: "Codeburn",
  vault: "Vault",
  settings: "Settings",
};

export function NeganShell() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [loginError, setLoginError] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");

  const [activeView, setActiveView] = useState<ViewId>("chat");
  const [soonTarget, setSoonTarget] = useState<SoonItem>(SOON_ITEMS[0]);
  const [showActivity, setShowActivity] = useState(true);

  const [isWelcomeChat, setIsWelcomeChat] = useState(false);
  const [execState, setExecState] = useState<ExecutionState>("awaiting");
  const [diffDecision, setDiffDecision] = useState<DiffDecision>("pending");
  const [rejectComment, setRejectComment] = useState("");
  const [submittedRejectComment, setSubmittedRejectComment] = useState("");
  const [showHighRiskModal, setShowHighRiskModal] = useState(false);

  const [composerText, setComposerText] = useState("");
  const [extraMessages, setExtraMessages] = useState<string[]>([]);

  const [editorState, setEditorState] = useState<EditorState>("ready");
  const [vaultConnected, setVaultConnected] = useState(true);
  const [showProjectModal, setShowProjectModal] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && execState === "running") {
        setExecState("idle");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [execState]);

  const topbarTitle = activeView === "soon" ? soonTarget.label : VIEW_TITLES[activeView];

  const handleSendTask = () => {
    const trimmed = composerText.trim();
    if (!trimmed) return;
    setIsWelcomeChat(false);
    setExtraMessages((prev) => [...prev, trimmed]);
    setComposerText("");
    setExecState("running");
  };

  if (!isAuthenticated) {
    return (
      <section className="login-shell" aria-label="Autenticação">
        <div className="login-card">
          <div className="login-brand">
            <img src="/logo/negan-logo.webp" alt="Logo do Negan" className="login-logo" />
            <h1>Negan</h1>
            <p>Ambiente pessoal de engenharia com agente isolado, revisão de diff e controle de custo.</p>
          </div>

          {loginError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
              <span>Não foi possível entrar. Verifique suas credenciais ou tente novamente com o Google.</span>
            </div>
          )}

          <button
            className="btn btn-primary btn-block"
            type="button"
            onClick={() => {
              setLoginError(false);
              setIsAuthenticated(true);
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
              setIsAuthenticated(true);
            }}
          >
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <input id="login-email" className="input" type="email" placeholder="voce@exemplo.com" />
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
              <button className="btn btn-block" type="submit">
                Entrar com email e senha
              </button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => setLoginError(true)}>
                Simular falha de login (AUTH_FAILED)
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  const fase2Items = SOON_ITEMS.filter((i) => i.phase === "Fase 2");
  const fase3Items = SOON_ITEMS.filter((i) => i.phase === "Fase 3");

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegação principal">
        <div className="sidebar-header">
          <div className="brand-row">
            <img src="/logo/negan-logo.webp" alt="Negan" className="brand-logo-sm" />
            <span className="brand-name">Negan</span>
          </div>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setShowProjectModal(true)}>
            Projeto
          </button>
        </div>

        <div className="new-chat-wrap">
          <button
            className="btn btn-primary btn-new-chat"
            type="button"
            onClick={() => {
              setActiveView("chat");
              setIsWelcomeChat(true);
              setExecState("idle");
            }}
          >
            + Novo Chat
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Principal (MVP)</div>
          {MVP_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeView === item.id ? "active" : ""}`}
              type="button"
              onClick={() => setActiveView(item.id)}
            >
              <span className="nav-item-left">
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </span>
              {item.id === "chat" && diffDecision === "pending" && (
                <span className="badge badge-amber">1</span>
              )}
            </button>
          ))}

          <div className="nav-section-label">Fase 2 (Em breve)</div>
          {fase2Items.map((item) => (
            <button
              key={item.id}
              className={`nav-item future ${
                activeView === "soon" && soonTarget.id === item.id ? "active" : ""
              }`}
              type="button"
              onClick={() => {
                setSoonTarget(item);
                setActiveView("soon");
              }}
            >
              <span className="nav-item-left">
                <NavIcon name={item.id} />
                <span>{item.label}</span>
              </span>
              {item.id === "subagents" && <span className="badge badge-muted">Em breve</span>}
            </button>
          ))}

          <div className="nav-section-label">Fase 3 (Em breve)</div>
          {fase3Items.map((item) => (
            <button
              key={item.id}
              className={`nav-item future ${
                activeView === "soon" && soonTarget.id === item.id ? "active" : ""
              }`}
              type="button"
              onClick={() => {
                setSoonTarget(item);
                setActiveView("soon");
              }}
            >
              <span className="nav-item-left">
                <NavIcon name={item.id} />
                <span>{item.label}</span>
              </span>
            </button>
          ))}

          <div className="nav-section-label">Conversas Recentes</div>
          <button
            className={`recent-chat-item ${!isWelcomeChat ? "active" : ""}`}
            type="button"
            onClick={() => {
              setActiveView("chat");
              setIsWelcomeChat(false);
            }}
          >
            <span>Refatorar validação de auth</span>
          </button>
          <button
            className={`recent-chat-item ${isWelcomeChat ? "active" : ""}`}
            type="button"
            onClick={() => {
              setActiveView("chat");
              setIsWelcomeChat(true);
            }}
          >
            <span>Nova conversa</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <span>v0.1 · PoC</span>
          <button
            className="btn btn-ghost btn-sm"
            type="button"
            onClick={() => {
              setLoginError(false);
              setIsAuthenticated(false);
            }}
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{topbarTitle}</span>
          </div>
          <div className="topbar-right">
            <button className="btn btn-sm" type="button" onClick={() => setShowActivity((v) => !v)}>
              Atividade
            </button>
          </div>
        </header>

        {activeView === "chat" && (
          <section className="view-container">
            <div className="chat-scroll">
              {isWelcomeChat ? (
                <div className="chat-welcome">
                  <div className="welcome-logo-box">
                    <img src="/logo/negan-logo.webp" alt="Logo Negan" />
                  </div>
                  <h2>Negan</h2>
                  <p>
                    Peça uma tarefa de engenharia. O agente trabalha em uma cópia isolada e nada entra no projeto real sem a sua aprovação no diff.
                  </p>
                  <div className="prompt-pills">
                    {[
                      "Adicione validação com Zod na rota de login e crie testes unitários.",
                      "Revise o tratamento de erros do módulo Guard para garantir falha fechada.",
                      "Crie um script de diagnóstico do ambiente local.",
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        className="prompt-pill"
                        type="button"
                        onClick={() => setComposerText(prompt)}
                      >
                        {prompt.slice(0, 34)}...
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="msg user" style={{ marginBottom: 16 }}>
                    <div className="msg-header">
                      <span className="msg-author">Você</span>
                      <span>00:42</span>
                    </div>
                    <div className="msg-body">
                      Implemente a validação de entrada da rota de login com Zod e atualize o script de build no package.json.
                    </div>
                  </div>

                  <div className="msg" style={{ marginBottom: 16 }}>
                    <div className="msg-header">
                      <span className="msg-author">Negan · Antigravity (agy)</span>
                      <span>00:43</span>
                      <span className="badge badge-blue">Contêiner isolado</span>
                    </div>
                    <div className="msg-body">
                      Concluí a tarefa na cópia de trabalho. Criei o schema de validação em{" "}
                      <span className="mono">src/core/auth-schema.ts</span>, adicionei os testes unitários em{" "}
                      <span className="mono">src/core/auth-schema.test.ts</span> e ajustei o script de verificação em{" "}
                      <span className="mono">package.json</span>. Revise o diff abaixo antes de aplicar no projeto real.
                    </div>
                  </div>

                  <div className="diff-card" style={{ marginBottom: 16 }}>
                    <div className="diff-card-header">
                      <div className="diff-card-title">
                        <span>Diff da execução</span>
                        <span className="badge badge-amber">3 arquivos</span>
                      </div>
                      <div className="diff-stats">
                        <span className="stat-add">+28</span>
                        <span className="stat-del">-2</span>
                      </div>
                    </div>

                    <div className="diff-warnings">
                      <div className="alert alert-warning">
                        <span>
                          <strong>Arquivo aberto com alterações não salvas:</strong>{" "}
                          <span className="mono">src/core/auth-schema.ts</span> está modificado no editor embutido.
                        </span>
                      </div>
                      <div className="alert alert-error">
                        <span>
                          <strong>Arquivo de alto risco no diff (RF27):</strong>{" "}
                          <span className="mono">package.json</span> (scripts) será executado fora do contêiner após aprovação. Exige segunda confirmação.
                        </span>
                      </div>
                    </div>

                    <div className="diff-file-list">
                      <div className="diff-file">
                        <div className="diff-file-head">
                          <div className="diff-file-path">
                            <span className="badge badge-green">Criado</span>
                            <span>src/core/auth-schema.ts</span>
                          </div>
                          <span className="stat-add mono">+18</span>
                        </div>
                        <pre className="diff-code">
                          <span className="diff-line add">+ import &#123; z &#125; from &quot;zod&quot;;</span>
                          <span className="diff-line add">+</span>
                          <span className="diff-line add">+ export const loginSchema = z.object(&#123;</span>
                          <span className="diff-line add">+   email: z.string().email(),</span>
                          <span className="diff-line add">+   password: z.string().min(12).max(72),</span>
                          <span className="diff-line add">+ &#125;);</span>
                        </pre>
                      </div>

                      <div className="diff-file">
                        <div className="diff-file-head">
                          <div className="diff-file-path">
                            <span className="badge badge-amber">Alto risco</span>
                            <span className="badge badge-blue">Alterado</span>
                            <span>package.json</span>
                          </div>
                          <span className="mono">
                            <span className="stat-add">+2</span> <span className="stat-del">-2</span>
                          </span>
                        </div>
                        <pre className="diff-code">
                          <span className="diff-line ctx">  &quot;scripts&quot;: &#123;</span>
                          <span className="diff-line del">-   &quot;test&quot;: &quot;echo no tests&quot;</span>
                          <span className="diff-line add">+   &quot;test&quot;: &quot;vitest run&quot;,</span>
                          <span className="diff-line add">+   &quot;lint&quot;: &quot;eslint src&quot;</span>
                          <span className="diff-line ctx">  &#125;</span>
                        </pre>
                      </div>

                      <div className="diff-file">
                        <div className="diff-file-head">
                          <div className="diff-file-path">
                            <span className="badge badge-green">Criado</span>
                            <span>src/core/auth-schema.test.ts</span>
                          </div>
                          <span className="stat-add mono">+10</span>
                        </div>
                        <pre className="diff-code">
                          <span className="diff-line add">+ import &#123; describe, it, expect &#125; from &quot;vitest&quot;;</span>
                          <span className="diff-line add">+ import &#123; loginSchema &#125; from &quot;./auth-schema&quot;;</span>
                          <span className="diff-line add">+ describe(&quot;loginSchema&quot;, () =&gt; &#123; /* ... */ &#125;);</span>
                        </pre>
                      </div>
                    </div>

                    <div className="diff-actions">
                      {diffDecision === "pending" && (
                        <>
                          <div className="field" style={{ marginBottom: 0 }}>
                            <label htmlFor="reject-comment">
                              Comentário opcional ao rejeitar (RF26 — enviado na próxima execução)
                            </label>
                            <input
                              id="reject-comment"
                              className="input"
                              type="text"
                              placeholder="Ex.: Mantenha o script de lint separado e cubra senha com mais de 72 bytes."
                              value={rejectComment}
                              onChange={(e) => setRejectComment(e.target.value)}
                            />
                          </div>
                          <div className="diff-actions-row">
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                              Aprovação aplica todos os arquivos no projeto real via Guard.
                            </span>
                            <div className="approval-buttons">
                              <button
                                className="btn btn-danger"
                                type="button"
                                onClick={() => {
                                  setSubmittedRejectComment(rejectComment.trim());
                                  setDiffDecision("rejected");
                                  setExecState("idle");
                                }}
                              >
                                Rejeitar
                              </button>
                              <button
                                className="btn btn-success"
                                type="button"
                                onClick={() => setShowHighRiskModal(true)}
                              >
                                Aprovar tudo
                              </button>
                            </div>
                          </div>
                        </>
                      )}

                      {diffDecision === "approved" && (
                        <div className="alert alert-success">
                          <span>Alterações aprovadas e aplicadas no projeto real via Guard.</span>
                        </div>
                      )}

                      {diffDecision === "rejected" && (
                        <div className="alert alert-error">
                          <span>
                            {submittedRejectComment
                              ? `Diff rejeitado. Comentário salvo para a próxima execução: "${submittedRejectComment}"`
                              : "Diff rejeitado. Nenhuma alteração foi aplicada ao projeto real."}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {extraMessages.map((msg, idx) => (
                    <div key={idx} className="msg user" style={{ marginBottom: 16 }}>
                      <div className="msg-header">
                        <span className="msg-author">Você</span>
                        <span>agora</span>
                      </div>
                      <div className="msg-body">{msg}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="composer-wrap">
              <div className="composer-inner">
                <div className="composer-box">
                  <button className="composer-icon-btn" type="button" title="Anexar arquivo" aria-label="Anexar arquivo">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                    </svg>
                  </button>
                  <button className="composer-icon-btn" type="button" title="Modo voz" aria-label="Modo voz">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 10v3" />
                      <path d="M6 6v11" />
                      <path d="M10 3v18" />
                      <path d="M14 8v7" />
                      <path d="M18 5v13" />
                      <path d="M22 10v3" />
                    </svg>
                  </button>

                  <textarea
                    className="composer-textarea"
                    rows={1}
                    placeholder="Mensagem..."
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendTask();
                      }
                    }}
                  />

                  {execState === "running" ? (
                    <button
                      className="composer-stop-btn"
                      type="button"
                      title="Interromper (Esc)"
                      aria-label="Interromper execução"
                      onClick={() => setExecState("idle")}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="5" y="5" width="14" height="14" rx="2" />
                      </svg>
                    </button>
                  ) : (
                    <button
                      className="composer-send-btn"
                      type="button"
                      title="Enviar"
                      aria-label="Enviar mensagem"
                      onClick={handleSendTask}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                    </button>
                  )}

                  <button className="composer-icon-btn" type="button" title="Gravar áudio" aria-label="Gravar áudio">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="22" />
                    </svg>
                  </button>
                </div>

                <div className="composer-bottom-bar">
                  <div className="composer-chips">
                    <button className="composer-chip amber" type="button">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                      <span>Ignorar permissões</span>
                    </button>

                    <button className="composer-chip blue" type="button">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                      <span>Telegram</span>
                    </button>

                    <button className="composer-chip composer-chip-icon-only" type="button" title="Subagentes">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="6" height="6" rx="1" />
                        <rect x="15" y="15" width="6" height="6" rx="1" />
                        <rect x="3" y="15" width="6" height="6" rx="1" />
                        <path d="M6 9v6" />
                        <path d="M9 18h6" />
                      </svg>
                    </button>

                    <button className="composer-chip" type="button" onClick={() => setShowProjectModal(true)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                      </svg>
                      <span>Repo</span>
                    </button>

                    <button
                      className="composer-chip"
                      type="button"
                      onClick={() => {
                        setSoonTarget(SOON_ITEMS.find((i) => i.id === "pipeline") || SOON_ITEMS[0]);
                        setActiveView("soon");
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="6" y1="3" x2="6" y2="15" />
                        <circle cx="18" cy="6" r="3" />
                        <circle cx="6" cy="18" r="3" />
                        <path d="M18 9a9 9 0 0 1-9 9" />
                      </svg>
                      <span>Pipeline</span>
                    </button>

                    <button
                      className="composer-chip"
                      type="button"
                      onClick={() => {
                        setSoonTarget(SOON_ITEMS.find((i) => i.id === "workflows") || SOON_ITEMS[0]);
                        setActiveView("soon");
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                      </svg>
                      <span>Workflows</span>
                    </button>
                  </div>

                  <button className="composer-model-btn" type="button" title="Selecionar modelo">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e58a08" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="4" width="16" height="16" rx="3" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>Opus 4.8</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === "codigo" && (
          <section className="view-container">
            <div className="vscode-shell">
              <div className="vscode-banner">
                <div>
                  <strong>Editor embutido (openvscode-server · WebContentsView)</strong>
                  <span style={{ marginLeft: 10, color: "var(--text-muted)" }}>
                    Tema e fonte sincronizados do VS Code local
                  </span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-sm" type="button" onClick={() => setEditorState("ready")}>
                    Disponível
                  </button>
                  <button className="btn btn-sm" type="button" onClick={() => setEditorState("loading")}>
                    Carregando
                  </button>
                  <button className="btn btn-sm" type="button" onClick={() => setEditorState("unavailable")}>
                    Indisponível
                  </button>
                </div>
              </div>

              {editorState === "ready" && (
                <div className="vscode-body">
                  <div className="vscode-explorer">
                    <div style={{ fontSize: 11, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8 }}>
                      NEGAN-APP
                    </div>
                    <div className="vscode-tree-item active">src/core/auth-schema.ts</div>
                    <div className="vscode-tree-item">src/core/auth-schema.test.ts</div>
                    <div className="vscode-tree-item">src/guard/file-guard.ts</div>
                    <div className="vscode-tree-item">package.json</div>
                  </div>
                  <div className="vscode-editor-col">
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
                    <strong>EDITOR_UNAVAILABLE:</strong> O processo do openvscode-server encerrou inesperadamente. O fluxo de Chat e aprovação de diff continua funcionando normalmente.
                  </p>
                  <button className="btn btn-primary btn-sm" type="button" onClick={() => setEditorState("ready")}>
                    Reiniciar editor
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {activeView === "logs" && (
          <section className="view-container">
            <div className="page-scroll">
              <div className="page-inner">
                <div className="page-header">
                  <div>
                    <h1>Logs de Execução</h1>
                    <p>Histórico sincronizado entre computadores. Arquivos registram apenas caminho, hash e resumo.</p>
                  </div>
                  <span className="badge badge-green">Supabase conectado</span>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Execução</th>
                        <th>Projeto</th>
                        <th>Estado</th>
                        <th>Tokens / Custo</th>
                        <th>Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Validação de login com Zod</td>
                        <td className="mono">negan-app</td>
                        <td><span className="badge badge-amber">Aguardando aprovação</span></td>
                        <td className="mono">14.2k · $0.042</td>
                        <td>Hoje, 00:43</td>
                      </tr>
                      <tr>
                        <td>Revisão do Redator de segredos</td>
                        <td className="mono">negan-app</td>
                        <td><span className="badge badge-green">Aprovado</span></td>
                        <td className="mono">9.8k · $0.029</td>
                        <td>Ontem, 21:15</td>
                      </tr>
                      <tr>
                        <td>Migração de schema inicial</td>
                        <td className="mono">negan-app</td>
                        <td><span className="badge badge-red">Erro (AGENT_TIMEOUT)</span></td>
                        <td className="mono">Não medido</td>
                        <td>Ontem, 18:02</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === "codeburn" && (
          <section className="view-container">
            <div className="page-scroll">
              <div className="page-inner">
                <div className="page-header">
                  <div>
                    <h1>Codeburn — Relatório de Custos</h1>
                    <p>Consumo de tokens, duração e custo por execução do agente.</p>
                  </div>
                  <span className="badge badge-muted">Provedor: Antigravity (agy)</span>
                </div>

                <div className="kpi-grid">
                  <div className="kpi-card">
                    <span className="kpi-title">Custo Total (30d)</span>
                    <span className="kpi-num">$1.842</span>
                    <span className="kpi-sub">18 execuções medidas</span>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-title">Total Tokens</span>
                    <span className="kpi-num">612.4k</span>
                    <span className="kpi-sub">In: 540k / Out: 72.4k</span>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-title">Taxa de Aprovação</span>
                    <span className="kpi-num" style={{ color: "var(--green)" }}>83%</span>
                    <span className="kpi-sub">15 aprovadas / 3 rejeitadas</span>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-title">Sem Medição</span>
                    <span className="kpi-num">2</span>
                    <span className="kpi-sub">Controladas por tempo/iteração</span>
                  </div>
                </div>

                <div className="panel-card">
                  <h3>Custo por execução recente</h3>
                  <p className="panel-card-sub">Distribuição de gasto em dólares por tarefa solicitada.</p>
                  {[
                    { name: "1. Refatorar Guard e Redator", width: "82%", color: "var(--accent)", cost: "$0.610" },
                    { name: "2. Testes unitários Auth", width: "48%", color: "var(--green)", cost: "$0.355" },
                    { name: "3. Validação Zod no login", width: "24%", color: "var(--blue)", cost: "$0.042" },
                    { name: "4. Ajuste de Dockerfile", width: "14%", color: "var(--purple)", cost: "$0.029" },
                  ].map((row) => (
                    <div key={row.name} className="bar-row">
                      <span>{row.name}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: row.width, background: row.color }} />
                      </div>
                      <span className="mono" style={{ textAlign: "right" }}>{row.cost}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === "vault" && (
          <section className="view-container">
            <div className="page-scroll">
              <div className="page-inner">
                <div className="page-header">
                  <div>
                    <h1>Vault — Credenciais do Agente</h1>
                    <p>Credenciais guardadas exclusivamente no Credential Manager do Windows.</p>
                  </div>
                </div>
                <div className="panel-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <strong style={{ fontSize: 15 }}>Antigravity (agy via ACP)</strong>
                      <span className={`badge ${vaultConnected ? "badge-green" : "badge-red"}`}>
                        {vaultConnected ? "Conectado" : "Desconectado"}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)" }}>
                      Sessão cifrada armazenada no Cofre local. Usada apenas dentro do contêiner isolado.
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-sm" type="button" onClick={() => setVaultConnected(true)}>
                      Substituir credencial
                    </button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => setVaultConnected(false)}>
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === "settings" && (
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
                      <input id="cfg-agent-name" className="input" defaultValue="Negan Coder" />
                    </div>
                    <div className="field">
                      <label htmlFor="cfg-max-tokens">Limite de tokens por execução</label>
                      <input id="cfg-max-tokens" className="input mono" defaultValue="100000" />
                    </div>
                    <button className="btn btn-primary btn-sm" type="button">Salvar limites</button>
                  </div>

                  <div className="panel-card">
                    <h3>Arquivos Sensíveis (RF20)</h3>
                    <p className="panel-card-sub">Excluídos automaticamente da cópia de trabalho no contêiner.</p>
                    <div className="field">
                      <label htmlFor="cfg-sensitive">Padrões bloqueados</label>
                      <textarea id="cfg-sensitive" className="textarea mono" rows={4} defaultValue={".env\n.env.*\n**/*.pem\n**/*.key\nsecrets/**"} />
                    </div>
                    <button className="btn btn-sm" type="button">Atualizar lista</button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === "soon" && (
          <section className="view-container">
            <div className="coming-soon">
              <span className="badge badge-amber">{soonTarget.phase}</span>
              <h2>{soonTarget.label}</h2>
              <p>
                <strong>Em breve.</strong> Esta área já faz parte da estrutura do Negan e será habilitada nas próximas fases após a conclusão do MVP.
              </p>
              <button className="btn btn-primary btn-sm" type="button" onClick={() => setActiveView("chat")}>
                Voltar para o Chat
              </button>
            </div>
          </section>
        )}
      </main>

      {showActivity && (
        <aside className="activity-panel" aria-label="Atividade da execução">
          <div className="activity-header">
            <span>Atividade</span>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setShowActivity(false)}>
              ✕
            </button>
          </div>
          <div className="activity-body">
            <div className="activity-metric-card">
              <span className="metric-label">Estado atual</span>
              <div>
                <span className={`badge ${execState === "awaiting" ? "badge-amber" : execState === "running" ? "badge-blue" : "badge-muted"}`}>
                  {execState === "awaiting" ? "Aguardando aprovação" : execState === "running" ? "Executando" : "Ocioso"}
                </span>
              </div>
            </div>
            <div className="activity-metric-card">
              <span className="metric-label">Consumo da execução</span>
              <span className="metric-value">$0.042</span>
              <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>14.200 tokens (in: 11.8k / out: 2.4k)</span>
            </div>
            <div className="activity-metric-card">
              <span className="metric-label">Limites ativos</span>
              <span style={{ fontSize: 12.5 }}>Iterações: <strong className="mono">4 / 15</strong></span>
              <span style={{ fontSize: 12.5 }}>Tempo ativo: <strong className="mono">00:53 / 10:00</strong></span>
            </div>
          </div>
        </aside>
      )}

      {showHighRiskModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3>Confirmar arquivo de alto risco</h3>
            <div className="alert alert-error">
              <span>
                O diff altera <span className="mono">package.json</span> (scripts de execução). Após aprovado, esse arquivo rodará fora do contêiner na sua máquina.
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
              Tem certeza de que revisou as alterações e deseja aplicar todo o diff no projeto real?
            </p>
            <div className="modal-actions">
              <button className="btn" type="button" onClick={() => setShowHighRiskModal(false)}>Cancelar</button>
              <button
                className="btn btn-success"
                type="button"
                onClick={() => {
                  setShowHighRiskModal(false);
                  setDiffDecision("approved");
                  setExecState("idle");
                }}
              >
                Confirmar e aplicar tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {showProjectModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3>Abrir projeto</h3>
            <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)" }}>
              Selecione um projeto recente ou escolha uma pasta local.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn" type="button" style={{ justifyContent: "space-between" }} onClick={() => setShowProjectModal(false)}>
                <span>negan-app</span>
                <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>C:\Projetos\Negan</span>
              </button>
              <button className="btn" type="button" style={{ justifyContent: "space-between" }} onClick={() => setShowProjectModal(false)}>
                <span>api-pagamentos</span>
                <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>C:\Projetos\api-pagamentos</span>
              </button>
            </div>
            <div className="modal-actions">
              <button className="btn" type="button" onClick={() => setShowProjectModal(false)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
