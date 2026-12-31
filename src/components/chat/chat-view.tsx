"use client";

import { SOON_ITEMS, type DiffDecision, type ExecutionState, type SoonItem } from "@/types/ui";

interface ChatViewProps {
  isWelcomeChat: boolean;
  execState: ExecutionState;
  diffDecision: DiffDecision;
  rejectComment: string;
  submittedRejectComment: string;
  composerText: string;
  extraMessages: string[];
  onComposerChange: (val: string) => void;
  onSendTask: () => void;
  onInterrupt: () => void;
  onRejectCommentChange: (val: string) => void;
  onRejectDiff: () => void;
  onRequestApproveDiff: () => void;
  onOpenProjectModal: () => void;
  onNavigateSoon: (item: SoonItem) => void;
}

const QUICK_PROMPTS = [
  "Adicione validação com Zod na rota de login e crie testes unitários.",
  "Revise o tratamento de erros do módulo Guard para garantir falha fechada.",
  "Crie um script de diagnóstico do ambiente local.",
];

export function ChatView({
  isWelcomeChat,
  execState,
  diffDecision,
  rejectComment,
  submittedRejectComment,
  composerText,
  extraMessages,
  onComposerChange,
  onSendTask,
  onInterrupt,
  onRejectCommentChange,
  onRejectDiff,
  onRequestApproveDiff,
  onOpenProjectModal,
  onNavigateSoon,
}: ChatViewProps) {
  return (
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
              {QUICK_PROMPTS.map((prompt) => (
                <button key={prompt} className="prompt-pill" type="button" onClick={() => onComposerChange(prompt)}>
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
                        onChange={(e) => onRejectCommentChange(e.target.value)}
                      />
                    </div>
                    <div className="diff-actions-row">
                      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        Aprovação aplica todos os arquivos no projeto real via Guard.
                      </span>
                      <div className="approval-buttons">
                        <button className="btn btn-danger" type="button" onClick={onRejectDiff}>
                          Rejeitar
                        </button>
                        <button className="btn btn-success" type="button" onClick={onRequestApproveDiff}>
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
                <path d="M2 10v3" /><path d="M6 6v11" /><path d="M10 3v18" /><path d="M14 8v7" /><path d="M18 5v13" /><path d="M22 10v3" />
              </svg>
            </button>

            <textarea
              className="composer-textarea"
              rows={1}
              placeholder="Mensagem..."
              value={composerText}
              onChange={(e) => onComposerChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSendTask();
                }
              }}
            />

            {execState === "running" ? (
              <button className="composer-stop-btn" type="button" title="Interromper (Esc)" aria-label="Interromper execução" onClick={onInterrupt}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="5" y="5" width="14" height="14" rx="2" />
                </svg>
              </button>
            ) : (
              <button className="composer-send-btn" type="button" title="Enviar" aria-label="Enviar mensagem" onClick={onSendTask}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
                </svg>
              </button>
            )}

            <button className="composer-icon-btn" type="button" title="Gravar áudio" aria-label="Gravar áudio">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" />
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
                  <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
                </svg>
                <span>Telegram</span>
              </button>
              <button className="composer-chip composer-chip-icon-only" type="button" title="Subagentes">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" />
                  <rect x="3" y="15" width="6" height="6" rx="1" /><path d="M6 9v6" /><path d="M9 18h6" />
                </svg>
              </button>
              <button className="composer-chip" type="button" onClick={onOpenProjectModal}>
                <span>Repo</span>
              </button>
              <button className="composer-chip" type="button" onClick={() => onNavigateSoon(SOON_ITEMS.find((i) => i.id === "pipeline") || SOON_ITEMS[0])}>
                <span>Pipeline</span>
              </button>
              <button className="composer-chip" type="button" onClick={() => onNavigateSoon(SOON_ITEMS.find((i) => i.id === "workflows") || SOON_ITEMS[0])}>
                <span>Workflows</span>
              </button>
            </div>

            <button className="composer-model-btn" type="button" title="Selecionar modelo">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e58a08" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="12" cy="12" r="3" />
              </svg>
              <span>Opus 4.8</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
