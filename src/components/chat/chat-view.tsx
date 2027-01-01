"use client";

import { ChatComposer } from "@/components/chat/chat-composer";
import { DiffCard } from "@/components/chat/diff-card";
import type { DiffDecision, ExecutionState, SoonItem } from "@/types/ui";

/* - Tipos e Sugestões - */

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

/* - Visualização Principal do Chat - */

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
              <img
                src="/logo/negan-logo.webp"
                alt="Logo Negan"
              />
            </div>

            <h2>Negan</h2>

            <p>Peça uma tarefa de engenharia. O agente trabalha em uma cópia isolada e nada entra no projeto real sem a sua aprovação no diff.</p>

            <div className="prompt-pills">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  className="prompt-pill"
                  type="button"
                  onClick={() => onComposerChange(prompt)}
                >
                  {prompt.slice(0, 34)}...
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div
              className="msg user"
              style={{ marginBottom: 16 }}
            >
              <div className="msg-header">
                <span className="msg-author">Você</span>
                <span>00:42</span>
              </div>

              <div className="msg-body">Implemente a validação de entrada da rota de login com Zod e atualize o script de build no package.json.</div>
            </div>

            <div
              className="msg"
              style={{ marginBottom: 16 }}
            >
              <div className="msg-header">
                <span className="msg-author">Negan · Antigravity (agy)</span>
                <span>00:43</span>
                <span className="badge badge-blue">Contêiner isolado</span>
              </div>

              <div className="msg-body">
                Concluí a tarefa na cópia de trabalho. Criei o schema de validação em{" "}
                <span className="mono">src/modules/auth/presentation/auth-schema.ts</span>, adicionei os testes unitários em{" "}
                <span className="mono">src/modules/auth/__tests__/auth-schema.test.ts</span> e ajustei o script de verificação em{" "}
                <span className="mono">package.json</span>. Revise o diff abaixo antes de aplicar no projeto real.
              </div>
            </div>

            <DiffCard
              diffDecision={diffDecision}
              rejectComment={rejectComment}
              submittedRejectComment={submittedRejectComment}
              onRejectCommentChange={onRejectCommentChange}
              onRejectDiff={onRejectDiff}
              onRequestApproveDiff={onRequestApproveDiff}
            />

            {extraMessages.map((msg, idx) => (
              <div
                key={idx}
                className="msg user"
                style={{ marginBottom: 16 }}
              >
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

      <ChatComposer
        execState={execState}
        composerText={composerText}
        onComposerChange={onComposerChange}
        onSendTask={onSendTask}
        onInterrupt={onInterrupt}
        onOpenProjectModal={onOpenProjectModal}
        onNavigateSoon={onNavigateSoon}
      />
    </section>
  );
}
