"use client";

import { ChatComposer } from "@/components/chat/chat-composer";
import { DiffCard } from "@/components/chat/diff-card";
import type { DiffDecision, ExecutionState, SoonItem, ViewId } from "@/types/ui";

/* - Tipos e Sugestões - */

interface ChatViewProps {
  isWelcomeChat: boolean;
  executionState: ExecutionState;
  diffDecision: DiffDecision;
  rejectComment: string;
  submittedRejectComment: string;
  composerText: string;
  extraMessages: string[];
  onComposerChange: (value: string) => void;
  onSendTask: () => void;
  onInterrupt: () => void;
  onRejectCommentChange: (value: string) => void;
  onRejectDiff: () => void;
  onRequestApproveDiff: () => void;
  onOpenProjectModal: () => void;
  onNavigateSoon: (item: SoonItem) => void;
  onSelectView?: (view: ViewId) => void;
}

const QUICK_PROMPTS = [
  "O que você pode fazer?",
  "Qual o status do sistema?",
  "Me ajude a organizar meu dia",
];

/* - Visualização Principal do Chat - */

export function ChatView({
  isWelcomeChat,
  executionState,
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
  onSelectView,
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

            <p>Seu assistente pessoal de IA. Pergunte qualquer coisa, delegue tarefas ou deixe-me executar ações no seu computador.</p>

            <div className="prompt-pills">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  className="prompt-pill"
                  type="button"
                  onClick={() => onComposerChange(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div
              className="message user"
              style={{ marginBottom: 16 }}
            >
              <div className="message-header">
                <span className="message-author">Você</span>
                <span>00:42</span>
              </div>

              <div className="message-body">Implemente a validação de entrada da rota de login com Zod e atualize o script de build no package.json.</div>
            </div>

            <div
              className="message"
              style={{ marginBottom: 16 }}
            >
              <div className="message-header">
                <span className="message-author">Negan · Antigravity (agy)</span>
                <span>00:43</span>
                <span className="badge badge-blue">Contêiner isolado</span>
              </div>

              <div className="message-body">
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

            {extraMessages.map((message, index) => (
              <div
                key={index}
                className="message user"
                style={{ marginBottom: 16 }}
              >
                <div className="message-header">
                  <span className="message-author">Você</span>
                  <span>agora</span>
                </div>

                <div className="message-body">{message}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ChatComposer
        executionState={executionState}
        composerText={composerText}
        onComposerChange={onComposerChange}
        onSendTask={onSendTask}
        onInterrupt={onInterrupt}
        onOpenProjectModal={onOpenProjectModal}
        onNavigateSoon={onNavigateSoon}
        onSelectView={onSelectView}
      />
    </section>
  );
}
