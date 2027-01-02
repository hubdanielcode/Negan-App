"use client";

import { useState } from "react";
import {
  ChevronRight,
  Code2,
  FolderGit2,
  GitBranch,
  GitFork,
  Network,
  Shield,
  X,
} from "lucide-react";

export interface PipelineOption {
  id: string;
  title: string;
  description: string;
  icon: "branch" | "fork" | "shield" | "code" | "network";
}

export interface NewPipelinePayload {
  type: string;
  name: string;
  repoPath: string;
}

export interface NewPipelineModalProps {
  isOpen?: boolean;
  onClose: () => void;
  onCreatePipeline?: (payload: NewPipelinePayload) => void;
}

const PIPELINE_OPTIONS: PipelineOption[] = [
  {
    id: "container-acp-task",
    title: "Tarefa no Contêiner (ACP)",
    description:
      "Executa o agente agy em cópia isolada no Docker com revisão de diff no Guard.",
    icon: "branch",
  },
  {
    id: "fullstack-mvp-feature",
    title: "Feature Fullstack (MVP)",
    description:
      "Schema Prisma, RLS, Zod, Server Action, UI e testes unitários no Vitest.",
    icon: "fork",
  },
  {
    id: "security-audit-rules",
    title: "Auditoria de Segurança (Regras 01–11)",
    description:
      "Verifica isolamento, Guard em falha fechada, Redator, Vault e limite de 500 linhas.",
    icon: "shield",
  },
  {
    id: "vitest-test-suite",
    title: "Suíte de Testes (Vitest)",
    description:
      "Gera e valida testes determinísticos para Guard, limites, custos e schemas.",
    icon: "code",
  },
  {
    id: "modular-refactoring",
    title: "Refatoração Modular",
    description:
      "Extrai módulos para domain/application/infrastructure respeitando Portas e Adaptadores.",
    icon: "network",
  },
];

function renderOptionIcon(icon: PipelineOption["icon"], selected: boolean) {
  const className = `w-5 h-5 shrink-0 transition-colors ${
    selected ? "text-[#e58a08]" : "text-[#777777]"
  }`;
  switch (icon) {
    case "branch":
      return <GitBranch className={className} />;
    case "fork":
      return <GitFork className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "network":
      return <Network className={className} />;
  }
}

export function NewPipelineModal({
  isOpen = true,
  onClose,
  onCreatePipeline,
}: NewPipelineModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedType, setSelectedType] = useState<string>("");
  const [pipelineName, setPipelineName] = useState<string>("Negan MVP");
  const [repoPath, setRepoPath] = useState<string>("C:\\Users\\...\\Negan");

  if (!isOpen) return null;

  const selectedOption = PIPELINE_OPTIONS.find((o) => o.id === selectedType);

  const stepSubtitles: Record<1 | 2 | 3, string> = {
    1: "Tipo de pipeline (1/3)",
    2: "Projeto e repositório (2/3)",
    3: "Confirmar execução (3/3)",
  };

  function handleNext() {
    if (step === 1) {
      if (!selectedType) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
      return;
    }
    onCreatePipeline?.({
      type: selectedType,
      name: pipelineName.trim() || "Nova Execução",
      repoPath: repoPath.trim() || "C:\\Users\\...\\Negan",
    });
    onClose();
  }

  function handleBack() {
    if (step === 1) {
      onClose();
      return;
    }
    setStep((prev) => (prev === 3 ? 2 : 1));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-pipeline-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#141414] border border-[#2e2e2e] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-2">
          <div>
            <h2
              id="new-pipeline-title"
              className="text-base font-semibold text-white leading-tight"
            >
              Novo Pipeline
            </h2>
            <p className="text-xs text-[#888888] mt-1">{stepSubtitles[step]}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1 rounded-md text-[#888888] hover:text-white hover:bg-[#1f1f1f] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-dot progress indicator */}
        <div className="flex items-center justify-center gap-2 py-3">
          {[1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`w-2 h-2 rounded-full transition-colors ${
                step === dot ? "bg-[#e58a08]" : "bg-[#3a3a3a]"
              }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <div className="px-5 pb-5">
          {step === 1 && (
            <div className="space-y-2.5">
              {PIPELINE_OPTIONS.map((option) => {
                const isSelected = selectedType === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedType(option.id)}
                    className={`w-full flex items-center gap-3.5 p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#1c1813] border-[#e58a08]/75"
                        : "bg-[#181818] border-[#2a2a2a] hover:border-[#3a3a3a] hover:bg-[#1c1c1c]"
                    }`}
                  >
                    {renderOptionIcon(option.icon, isSelected)}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-white">
                        {option.title}
                      </div>
                      <div className="text-xs text-[#888888] mt-0.5 leading-relaxed">
                        {option.description}
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-[#e58a08] bg-[#e58a08]/15"
                          : "border-[#555555]"
                      }`}
                    >
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#e58a08]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 py-2">
              <div>
                <label className="block text-xs font-medium text-[#b5b5b5] mb-1.5">
                  Nome do Pipeline
                </label>
                <input
                  type="text"
                  value={pipelineName}
                  onChange={(e) => setPipelineName(e.target.value)}
                  placeholder="Ex.: Negan MVP"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#181818] border border-[#2e2e2e] text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#e58a08]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#b5b5b5] mb-1.5">
                  Caminho do Repositório
                </label>
                <div className="relative">
                  <FolderGit2 className="w-4 h-4 text-[#777] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={repoPath}
                    onChange={(e) => setRepoPath(e.target.value)}
                    placeholder="C:\Users\...\Negan"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-[#181818] border border-[#2e2e2e] text-sm font-mono text-white placeholder-[#555] focus:outline-none focus:border-[#e58a08]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-lg bg-[#181818] border border-[#2a2a2a] p-4 space-y-3 my-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#888888]">Tipo</span>
                <span className="font-semibold text-white">
                  {selectedOption?.title ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#888888]">Nome</span>
                <span className="font-medium text-white">{pipelineName}</span>
              </div>
              <div className="flex items-center justify-between text-xs gap-4">
                <span className="text-[#888888] shrink-0">Repositório</span>
                <span className="font-mono text-[#b5b5b5] truncate">
                  {repoPath}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-[#242424] bg-[#121212]">
          <button
            type="button"
            onClick={handleBack}
            className="px-4 py-2 rounded-lg bg-[#1f1f1f] hover:bg-[#2a2a2a] border border-[#2e2e2e] text-sm font-medium text-[#d4d4d4] transition-colors cursor-pointer"
          >
            {step === 1 ? "Cancelar" : "Voltar"}
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={step === 1 && !selectedType}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              step === 1 && !selectedType
                ? "bg-[#e58a08]/40 text-black/60 cursor-not-allowed"
                : "bg-[#e58a08] hover:bg-[#f97316] text-black cursor-pointer"
            }`}
          >
            <span>{step === 3 ? "Iniciar Pipeline" : "Próximo"}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
