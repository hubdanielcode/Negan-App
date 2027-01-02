"use client";

import { useMemo, useState } from "react";
import { AudioLines, ChevronUp, Cpu, Folder, GitBranch, GitFork, Mic, Paperclip, Send, ShieldCheck, Square, Zap } from "lucide-react";
import { ModelSelectorPopover, PROVIDER_MODELS } from "@/components/chat/model-selector-popover";
import { type ExecutionState, type SoonItem, type ViewId } from "@/types/ui";

/* - Tipos - */

interface ChatComposerProps {
  executionState: ExecutionState;
  composerText: string;
  onComposerChange: (value: string) => void;
  onSendTask: () => void;
  onInterrupt: () => void;
  onOpenProjectModal: () => void;
  onNavigateSoon: (item: SoonItem) => void;
  onSelectView?: (view: ViewId) => void;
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
  onSelectView,
}: ChatComposerProps) {
  const [selectedModelId, setSelectedModelId] = useState("agy-hydrogen-medium");
  const [isModelPopoverOpen, setIsModelPopoverOpen] = useState(false);

  const selectedModel = useMemo(() => {
    for (const provider of PROVIDER_MODELS) {
      const found = provider.models.find((model) => model.id === selectedModelId);
      if (found) return found;
    }
    return PROVIDER_MODELS[0].models[1];
  }, [selectedModelId]);

  return (
    <div className="composer-wrapper">
      <div className="composer-inner relative">
        <ModelSelectorPopover
          isOpen={isModelPopoverOpen}
          onClose={() => setIsModelPopoverOpen(false)}
          selectedModelId={selectedModelId}
          onSelectModel={(model) => {
            setSelectedModelId(model.id);
            setIsModelPopoverOpen(false);
          }}
        />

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
            <span className="composer-chip amber" title="Toda escrita passa pelo Guard em falha fechada">
              <ShieldCheck size={12} strokeWidth={2} />
              <span>Guard ativo</span>
            </span>

            <button
              className="composer-chip"
              type="button"
              onClick={() => onSelectView?.("subagents")}
            >
              <GitFork size={12} strokeWidth={1.75} />
              <span>SubAgents</span>
            </button>

            <button className="composer-chip" type="button" onClick={onOpenProjectModal}>
              <Folder size={12} strokeWidth={1.75} />
              <span>Projeto</span>
            </button>

            <button
              className="composer-chip"
              type="button"
              onClick={() => onSelectView?.("pipeline")}
            >
              <GitBranch size={12} strokeWidth={1.75} />
              <span>Pipeline</span>
            </button>

            <button
              className="composer-chip"
              type="button"
              onClick={() => onSelectView?.("skills")}
            >
              <Zap size={12} strokeWidth={1.75} />
              <span>Skills</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11.5px] text-[#737373]">
              Medium · {selectedModel.contextWindow}
            </span>

            <button
              className="composer-model-button"
              type="button"
              title="Selecionar modelo"
              onClick={() => setIsModelPopoverOpen((open) => !open)}
            >
              <Cpu size={14} strokeWidth={1.75} className="text-[#e58a08]" />
              <span>{selectedModel.name}</span>
              <ChevronUp size={13} strokeWidth={1.75} className="text-[#737373]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
