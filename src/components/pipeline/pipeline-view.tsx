"use client";

import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  Clock,
  Cpu,
  DollarSign,
  Folder,
  GitBranch,
  History,
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  TrendingUp,
  X,
} from "lucide-react";
import { NewPipelineModal, type NewPipelinePayload } from "./new-pipeline-modal";

type PipelineTab = "chat" | "executions" | "metrics";
type StageMode = "AUTO" | "CONVERSA" | "LOOP";

interface PipelineStage {
  number: number;
  shortName: string;
  fullName: string;
  group: "ESCOPO" | "ISOLAMENTO" | "EXECUÇÃO" | "VALIDAÇÃO" | "APLICAR";
  mode: StageMode;
  cost: number;
  duration: string;
  model: string;
  barColor: string;
}

interface ExecutionItem {
  id: string;
  title: string;
  tasks: string;
  duration: string;
  cost: string;
  status: "concluído";
}

interface ChatLogItem {
  id: string;
  role: "agent" | "system";
  phase: string;
  time: string;
  content: string;
}

const STAGES: PipelineStage[] = [
  { number: 1, shortName: "Req", fullName: "Requisitos RF01–RF27", group: "ESCOPO", mode: "CONVERSA", cost: 0.012, duration: "18s", model: "agy", barColor: "bg-[#6366f1]" },
  { number: 2, shortName: "Plan", fullName: "Planejamento", group: "ESCOPO", mode: "CONVERSA", cost: 0.018, duration: "24s", model: "agy", barColor: "bg-[#8b5cf6]" },
  { number: 3, shortName: "Copy", fullName: "Cópia de Trabalho", group: "ISOLAMENTO", mode: "AUTO", cost: 0.004, duration: "6s", model: "agy", barColor: "bg-[#a78bfa]" },
  { number: 4, shortName: "Vault", fullName: "Credenciais", group: "ISOLAMENTO", mode: "AUTO", cost: 0.002, duration: "3s", model: "agy", barColor: "bg-[#7c3aed]" },
  { number: 5, shortName: "Docker", fullName: "Contêiner Endurecido", group: "ISOLAMENTO", mode: "AUTO", cost: 0.006, duration: "14s", model: "agy", barColor: "bg-[#38bdf8]" },
  { number: 6, shortName: "ACP", fullName: "Adaptador agy", group: "EXECUÇÃO", mode: "LOOP", cost: 0.074, duration: "1m 42s", model: "agy", barColor: "bg-[#f97316]" },
  { number: 7, shortName: "Redact", fullName: "Redator", group: "EXECUÇÃO", mode: "AUTO", cost: 0.005, duration: "5s", model: "agy", barColor: "bg-[#4ade80]" },
  { number: 8, shortName: "Diff", fullName: "Geração de Diff", group: "EXECUÇÃO", mode: "AUTO", cost: 0.011, duration: "12s", model: "agy", barColor: "bg-[#22c55e]" },
  { number: 9, shortName: "Guard", fullName: "Validação Falha Fechada", group: "VALIDAÇÃO", mode: "AUTO", cost: 0.014, duration: "16s", model: "agy", barColor: "bg-[#f59e0b]" },
  { number: 10, shortName: "Review", fullName: "Code Review / Vitest", group: "VALIDAÇÃO", mode: "LOOP", cost: 0.029, duration: "48s", model: "agy", barColor: "bg-[#3b82f6]" },
  { number: 11, shortName: "Apply", fullName: "Aplicação Atômica", group: "APLICAR", mode: "CONVERSA", cost: 0.009, duration: "10s", model: "agy", barColor: "bg-[#10b981]" },
];

const EXECUTIONS: ExecutionItem[] = [
  { id: "E1", title: "Etapa A · Fundação, Auth.js e Prisma", tasks: "6/6 tarefas", duration: "42s", cost: "$0.032", status: "concluído" },
  { id: "E2", title: "Etapa B1 · Portas, Limites e Redator", tasks: "8/8 tarefas", duration: "48s", cost: "$0.036", status: "concluído" },
  { id: "E3", title: "Etapa B2 · Guard em Falha Fechada", tasks: "9/9 tarefas", duration: "54s", cost: "$0.041", status: "concluído" },
  { id: "E4", title: "Etapa B3 · Contêiner Docker e ACP", tasks: "7/7 tarefas", duration: "1m 02s", cost: "$0.044", status: "concluído" },
  { id: "E5", title: "UI · Revisão de Diff e Métricas", tasks: "12/12 tarefas", duration: "52s", cost: "$0.031", status: "concluído" },
];

const INITIAL_CHAT_LOGS: ChatLogItem[] = [
  { id: "c1", role: "system", phase: "Etapa 3 · Copy", time: "14:02", content: "Cópia de trabalho isolada criada em área temporária. Arquivos .env, *.pem e *.key excluídos." },
  { id: "c2", role: "agent", phase: "Etapa 6 · ACP", time: "14:03", content: "Agente agy executado em contêiner não-root (--cap-drop=ALL, raiz somente leitura) via adaptador ACP." },
  { id: "c3", role: "system", phase: "Etapa 9 · Guard", time: "14:05", content: "Guard validou todos os caminhos sem links simbólicos ou path traversal. 0 violações registradas." },
  { id: "c4", role: "system", phase: "Etapa 10 · Review", time: "14:06", content: "Suíte Vitest concluída: 42/42 testes aprovados (100% Pass Rate). Pronto para aplicação atômica." },
];

const MODE_BADGE_STYLES: Record<StageMode, string> = {
  AUTO: "bg-[#14331d] text-[#4ade80] border-[#22c55e]/25",
  CONVERSA: "bg-[#13263e] text-[#60a5fa] border-[#3b82f6]/25",
  LOOP: "bg-[#33210b] text-[#fbbf24] border-[#f59e0b]/25",
};

const MAX_STAGE_COST = Math.max(...STAGES.map((s) => s.cost));

const STAGE_LEGEND = [
  { label: "Conversa", dotColor: "bg-[#3b82f6]" },
  { label: "Auto", dotColor: "bg-[#22c55e]" },
  { label: "Loop", dotColor: "bg-[#f59e0b]" },
];

const KPI_CARDS = [
  { label: "CUSTO TOTAL", value: "$0.184", sub: "agy via ACP / Contêiner local", icon: DollarSign, highlight: false },
  { label: "DURAÇÃO TOTAL", value: "4m 18s", sub: "11 etapas isoladas", icon: Clock, highlight: false },
  { label: "VIOLAÇÕES GUARD", value: "0", sub: "Falha fechada ativa", icon: RefreshCw, highlight: true },
  { label: "PASS RATE", value: "100%", sub: "42/42 testes", icon: TrendingUp, highlight: true },
  { label: "TOTAL TOKENS", value: "148.2K", sub: "In: 118.4K / Out: 29.8K", icon: Cpu, highlight: false },
  { label: "EVENTOS ACP", value: "38", sub: "Redator: 100% filtrado", icon: Activity, highlight: false },
];

const PIPELINE_TABS: { id: PipelineTab; label: string; icon: typeof MessageSquare }[] = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "executions", label: "Execuções", icon: GitBranch },
  { id: "metrics", label: "Métricas", icon: BarChart3 },
];

export function PipelineView() {
  const [activeTab, setActiveTab] = useState<PipelineTab>("metrics");
  const [selectedStageNum, setSelectedStageNum] = useState<number | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [pipelineName, setPipelineName] = useState("Negan MVP");
  const [repoPath, setRepoPath] = useState("C:\\Users\\...\\Negan");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatLogItem[]>(INITIAL_CHAT_LOGS);

  const selectedStage =
    selectedStageNum !== null
      ? STAGES.find((s) => s.number === selectedStageNum) ?? null
      : null;

  function handleCreatePipeline(payload: NewPipelinePayload) {
    setPipelineName(payload.name);
    setRepoPath(payload.repoPath);
    setSelectedStageNum(null);
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        role: "system",
        phase: "Comando",
        time: "Agora",
        content: trimmed,
      },
    ]);
    setChatInput("");
  }

  return (
    <div className="flex flex-col h-full w-full bg-[#0d0d0d] text-[#e5e5e5] overflow-hidden">
      {/* Top Horizontal Pipeline Stepper */}
      <div className="bg-[#0f0f0f] border-b border-[#242424] px-5 pt-2.5 pb-3 shrink-0 overflow-x-auto">
        <div className="min-w-[820px]">
          {/* Group labels */}
          <div className="grid grid-cols-11 text-[10px] font-semibold tracking-wider uppercase text-[#666666] mb-1.5">
            <div className="col-span-2 text-center">ESCOPO</div>
            <div className="col-span-3 text-center">ISOLAMENTO</div>
            <div className="col-span-3 text-center">EXECUÇÃO</div>
            <div className="col-span-2 text-center">VALIDAÇÃO</div>
            <div className="col-span-1 text-center">APLICAR</div>
          </div>

          {/* Connected numbered stages */}
          <div className="flex items-center">
            {STAGES.map((stage, index) => {
              const isSelected = selectedStageNum === stage.number;
              return (
                <div key={stage.number} className={`flex items-center ${index < STAGES.length - 1 ? "flex-1" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setSelectedStageNum((prev) => (prev === stage.number ? null : stage.number))}
                    className={`flex flex-col items-center px-2 py-1 rounded-md transition-all cursor-pointer shrink-0 ${
                      isSelected ? "border border-[#e58a08] bg-[#e58a08]/10" : "border border-transparent hover:bg-[#1a1a1a]"
                    }`}
                  >
                    <span className="text-[11px] font-mono text-[#a3a3a3] leading-none">{stage.number}</span>
                    <span className="text-[11px] font-medium text-[#e5e5e5] mt-0.5 leading-tight">{stage.shortName}</span>
                    <Check className="w-3 h-3 text-[#22c55e] mt-0.5" />
                  </button>
                  {index < STAGES.length - 1 && <div className="h-[2px] flex-1 bg-[#22c55e]/75 mx-1 min-w-[12px]" />}
                </div>
              );
            })}
          </div>

          {/* Execution badges row */}
          <div className="flex items-center gap-1.5 mt-2.5">
            {EXECUTIONS.map((execution) => (
              <button
                key={execution.id}
                type="button"
                onClick={() => setActiveTab("executions")}
                className="px-2.5 py-1 rounded border border-[#1f3d28] bg-[#0f2416] hover:border-[#22c55e]/60 text-[#4ade80] text-[11px] font-mono flex flex-col items-center leading-tight transition-colors cursor-pointer"
              >
                <span>{execution.id}</span>
                <Check className="w-2.5 h-2.5 text-[#22c55e] mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Phase Detail Bar & History Banner (etapas.png) */}
      {selectedStage && (
        <div className="shrink-0">
          <div className="bg-[#121212] border-b border-[#242424] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button type="button" onClick={() => setSelectedStageNum(null)} aria-label="Fechar detalhes da fase" className="text-[#888888] hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
              <span className="text-sm font-medium text-white">
                Fase {selectedStage.number} - {selectedStage.fullName} (concluída)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2 py-0.5 rounded bg-[#14331d] border border-[#22c55e]/30 text-[#4ade80] text-xs font-mono">
                {selectedStage.model}
              </span>
              <span className="text-xs font-mono text-[#777777] flex items-center gap-1.5 max-w-[200px] truncate">
                <Folder className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{repoPath}</span>
              </span>
              <span className="text-xs text-[#999999] flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5" />
                {selectedStage.duration}
              </span>
              <span className="text-xs font-mono text-[#e5e5e5]">
                ${selectedStage.cost.toFixed(3)}
              </span>
              <button
                type="button"
                onClick={() => setSelectedStageNum(null)}
                className="px-2.5 py-1 rounded-md bg-[#2a1215] hover:bg-[#3b181c] border border-[#ef4444]/40 text-[#f87171] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resetar Fase</span>
              </button>
            </div>
          </div>

          <div className="bg-[#2a1f0b] border-b border-[#e58a08]/30 px-5 py-1.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-[#fbbf24]">
              <History className="w-3.5 h-3.5" />
              <span>Visualizando histórico - Fase {selectedStage.number}</span>
            </div>
            <button type="button" onClick={() => setSelectedStageNum(null)} className="text-[#fbbf24] hover:text-[#fde68a] font-medium cursor-pointer">
              Voltar ao vivo
            </button>
          </div>
        </div>
      )}

      {/* Pipeline Sub-header */}
      <div className="bg-[#111111] border-b border-[#242424] px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedStageNum(null)}
            aria-label="Voltar"
            className="text-[#888888] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-sm font-semibold text-white leading-tight">
              {pipelineName}
            </div>
            <div className="text-xs text-[#777777]">Ciclo de execução isolada</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PIPELINE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#e58a08] text-black font-semibold"
                    : "text-[#a3a3a3] hover:text-white hover:bg-[#1a1a1a]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <div className="px-3 py-1.5 rounded-lg bg-[#181818] border border-[#2a2a2a] text-xs font-mono text-[#999999] flex items-center gap-1.5 max-w-[240px]">
            <Folder className="w-3.5 h-3.5 shrink-0 text-[#777777]" />
            <span className="truncate">{repoPath}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsNewModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#242424] border border-[#2e2e2e] text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#e58a08]" />
            <span>Novo Pipeline</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "metrics" && (
          <div className="max-w-7xl mx-auto space-y-5">
            <div>
              <h1 className="text-lg font-semibold text-white">
                Relatório de Métricas
              </h1>
              <p className="text-xs text-[#777777] mt-0.5">
                Resumo completo do pipeline: custo, tokens, tempo e resultado por fase.
              </p>
            </div>

            {/* 6 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {KPI_CARDS.map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="bg-[#141414] border border-[#242424] rounded-xl p-4"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#888888]">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{kpi.label}</span>
                    </div>
                    <div
                      className={`text-2xl font-bold mt-2 font-mono ${
                        kpi.highlight ? "text-[#22c55e]" : "text-white"
                      }`}
                    >
                      {kpi.value}
                    </div>
                    {kpi.sub && (
                      <div className="text-[11px] text-[#777777] mt-1 leading-snug">
                        {kpi.sub}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* CUSTO POR ETAPA Card */}
            <div className="bg-[#141414] border border-[#242424] rounded-xl p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-white">
                CUSTO POR ETAPA
              </div>
              <p className="text-xs text-[#777777] mt-0.5 mb-5">
                Quanto custou cada etapa do ciclo isolado (Req, Plan, Copy, Vault, Docker, ACP, Redact, Diff, Guard, Review, Apply)
              </p>

              <div className="space-y-2.5">
                {STAGES.map((stage) => {
                  const widthPercent = Math.max(
                    (stage.cost / MAX_STAGE_COST) * 100,
                    1.2
                  );
                  return (
                    <div
                      key={stage.number}
                      onClick={() => setSelectedStageNum(stage.number)}
                      className="grid grid-cols-[150px_76px_1fr_72px] items-center gap-3 group cursor-pointer"
                    >
                      <span className="text-xs text-[#d4d4d4] truncate group-hover:text-white transition-colors">
                        {stage.number}. {stage.fullName}
                      </span>

                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase border ${
                            MODE_BADGE_STYLES[stage.mode]
                          }`}
                        >
                          {stage.mode}
                        </span>
                      </div>

                      <div className="h-5 w-full rounded bg-[#1d1d1d] overflow-hidden">
                        <div
                          className={`h-full rounded transition-all ${stage.barColor}`}
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>

                      <span className="text-xs font-mono text-[#d4d4d4] text-right">
                        ${stage.cost.toFixed(3)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex items-center justify-end gap-5 mt-5 pt-3 border-t border-[#1f1f1f] text-xs text-[#999999]">
                {STAGE_LEGEND.map((item) => (
                  <span key={item.label} className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dotColor}`} />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "executions" && (
          <div className="max-w-5xl mx-auto space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Marcos de Execução do MVP
              </h2>
              <p className="text-xs text-[#777777] mt-0.5">
                5 etapas concluídas com isolamento Docker, Guard em falha fechada e testes no Vitest.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {EXECUTIONS.map((execution) => (
                <div key={execution.id} className="bg-[#141414] border border-[#242424] rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="px-2.5 py-1 rounded bg-[#0f2416] border border-[#1f3d28] text-[#4ade80] text-xs font-mono shrink-0">{execution.id}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{execution.title}</div>
                      <div className="text-xs text-[#777777] mt-0.5">{execution.tasks} · {execution.duration}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono text-[#e5e5e5]">{execution.cost}</div>
                    <div className="text-[11px] text-[#22c55e] mt-0.5">{execution.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div className="max-w-4xl mx-auto flex flex-col h-full min-h-[420px]">
            <div className="flex-1 space-y-3 mb-4">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="bg-[#141414] border border-[#242424] rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#e58a08]">{msg.phase}</span>
                    <span className="font-mono text-[#666666]">{msg.time}</span>
                  </div>
                  <p className="text-sm text-[#d4d4d4] leading-relaxed">{msg.content}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2 bg-[#141414] border border-[#2e2e2e] rounded-xl p-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Enviar instrução para o pipeline..."
                className="flex-1 bg-transparent px-3 py-1.5 text-sm text-white placeholder-[#666666] focus:outline-none"
              />
              <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-[#e58a08] hover:bg-[#f97316] text-black text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </form>
          </div>
        )}
      </div>

      <NewPipelineModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreatePipeline={handleCreatePipeline}
      />
    </div>
  );
}
