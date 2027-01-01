"use client";

import { AudioLines, Cpu, EyeOff, Folder, GitBranch, GitFork, Mic, Paperclip, Send, Square, Zap } from "lucide-react";
import { SOON_ITEMS, type ExecutionState, type SoonItem } from "@/types/ui";

/* - Tipos - */

interface ChatComposerProps {
  executionState: ExecutionState;
  composerText: string;
  onComposerChange: (value: string) => void;
  onSendTask: () => void;
  onInterrupt: () => void;
  onOpenProjectModal: () => void;
  onNavigateSoon: (item: SoonItem) => void;
}

/* - Composer de Tarefas - */

export function ChatComposer({
  executionState,
  composerText,
  onComposerChange,
  onSendTask,
  onInterrupt,
  onOpenProjectModal,
  onNavigateSoon,
}: ChatComposerProps) {
  return (
    <div className="composer-wrapper">

      <div className="composer-inner">

        <div className="composer-box">

          <button className="composer-icon-button" type="button" title="Anexar arquivo" aria-label="Anexar arquivo">
            <Paperclip size={16} strokeWidth={1.75} />
          </button>

          <button className="composer-icon-button" type="button" title="Modo voz" aria-label="Modo voz">
            <AudioLines size={16} strokeWidth={1.75} />
          </button>

          <textarea
            className="composer-textarea"
            rows={1}
            placeholder="Mensagem..."
            value={composerText}
            onChange={(event) => onComposerChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                onSendTask();
              }
            }}
          />

          {executionState === "running" ? (
            <button
              className="composer-stop-button"
              type="button"
              title="Interromper (Esc)"
              aria-label="Interromper execução"
              onClick={onInterrupt}
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              className="composer-send-button"
              type="button"
              title="Enviar"
              aria-label="Enviar mensagem"
              onClick={onSendTask}
            >
              <Send size={16} strokeWidth={1.75} />
            </button>
          )}

          <button className="composer-icon-button" type="button" title="Gravar áudio" aria-label="Gravar áudio">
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

            <button
              className="composer-chip"
              type="button"
              onClick={() => onNavigateSoon(SOON_ITEMS.find((item) => item.id === "pipeline") || SOON_ITEMS[0])}
            >
              <GitBranch size={12} strokeWidth={1.75} />
              <span>Pipeline</span>
            </button>

            <button
              className="composer-chip"
              type="button"
              onClick={() => onNavigateSoon(SOON_ITEMS.find((item) => item.id === "workflows") || SOON_ITEMS[0])}
            >
              <Zap size={12} strokeWidth={1.75} />
              <span>Workflows</span>
            </button>

          </div>

          <button className="composer-model-button" type="button" title="Selecionar modelo">
            <Cpu size={14} strokeWidth={1.75} className="text-[#e58a08]" />
            <span>Opus 4.8</span>
          </button>

        </div>

      </div>

    </div>
  );
}
