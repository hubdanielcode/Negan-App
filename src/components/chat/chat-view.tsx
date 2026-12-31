"use client";

import { AudioLines, Cpu, EyeOff, Folder, GitBranch, GitFork, Mic, Paperclip, Send, Square, Zap } from "lucide-react";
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
              <Paperclip size={16} strokeWidth={1.75} />
            </button>
            <button className="composer-icon-btn" type="button" title="Modo voz" aria-label="Modo voz">
              <AudioLines size={16} strokeWidth={1.75} />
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
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <button className="composer-send-btn" type="button" title="Enviar" aria-label="Enviar mensagem" onClick={onSendTask}>
                <Send size={16} strokeWidth={1.75} />
              </button>
            )}

            <button className="composer-icon-btn" type="button" title="Gravar áudio" aria-label="Gravar áudio">
              <Mic size={16} strokeWidth={1.75} />
            </button>
          </div>

          <div className="composer-bottom-bar">
            <div className="composer-chips">
              <button className="composer-chip amber" type="button">
                <EyeOff size={12} strokeWidth={2} />
                <span>Ignorar permissões</span>
              </button>
              <button className="composer-chip blue" type="button">
                <Send size={12} strokeWidth={2} />
                <span>Telegram</span>
              </button>
              <button className="composer-chip composer-chip-icon-only" type="button" title="Subagentes">
                <GitFork size={14} strokeWidth={1.75} />
              </button>
              <button className="composer-chip" type="button" onClick={onOpenProjectModal}>
                <Folder size={12} strokeWidth={1.75} />
                <span>Repo</span>
              </button>
              <button className="composer-chip" type="button" onClick={() => onNavigateSoon(SOON_ITEMS.find((i) => i.id === "pipeline") || SOON_ITEMS[0])}>
                <GitBranch size={12} strokeWidth={1.75} />
                <span>Pipeline</span>
              </button>
              <button className="composer-chip" type="button" onClick={() => onNavigateSoon(SOON_ITEMS.find((i) => i.id === "workflows") || SOON_ITEMS[0])}>
                <Zap size={12} strokeWidth={1.75} />
                <span>Workflows</span>
              </button>
            </div>

            <button className="composer-model-btn" type="button" title="Selecionar modelo">
              <Cpu size={14} strokeWidth={1.75} className="text-[#e58a08]" />
              <span>Opus 4.8</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
