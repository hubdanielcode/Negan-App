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

type PipelineTab = "chat" | "sprints" | "metrics";
type StageMode = "AUTO" | "CONVERSA" | "LOOP";

interface PipelineStage {
  number: number;
  shortName: string;
  fullName: string;
  group: "REVIEW" | "EVIDENCE" | "DECISION" | "SPEC" | "EXECUTION";
  mode: StageMode;
  cost: number;
  duration: string;
  model: string;
  barColor: string;
}

interface SprintItem {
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
  { number: 1, shortName: "Map", fullName: "Mapeamento", group: "REVIEW", mode: "AUTO", cost: 1.234, duration: "6m 12s", model: "opus", barColor: "bg-[#6366f1]" },
  { number: 2, shortName: "Target", fullName: "Triagem", group: "REVIEW", mode: "CONVERSA", cost: 1.514, duration: "8m 40s", model: "opus", barColor: "bg-[#8b5cf6]" },
  { number: 3, shortName: "Diag", fullName: "Diagnóstico", group: "EVIDENCE", mode: "AUTO", cost: 0.81, duration: "4m 18s", model: "opus", barColor: "bg-[#a78bfa]" },
  { number: 4, shortName: "Decide", fullName: "Entrevista", group: "DECISION", mode: "CONVERSA", cost: 1.235, duration: "7m 05s", model: "opus", barColor: "bg-[#7c3aed]" },
  { number: 5, shortName: "Spec", fullName: "Spec Generator", group: "SPEC", mode: "AUTO", cost: 0.834, duration: "5m 22s", model: "opus", barColor: "bg-[#38bdf8]" },
  { number: 6, shortName: "Val", fullName: "Spec Validator", group: "SPEC", mode: "CONVERSA", cost: 1.314, duration: "9m 11s", model: "opus", barColor: "bg-[#4ade80]" },
  { number: 7, shortName: "Enrich", fullName: "Spec Enricher", group: "SPEC", mode: "CONVERSA", cost: 7.392, duration: "16m 47s", model: "opus", barColor: "bg-[#22c55e]" },
  { number: 8, shortName: "Plan", fullName: "Planner", group: "SPEC", mode: "AUTO", cost: 0.767, duration: "4m 55s", model: "opus", barColor: "bg-[#f59e0b]" },
  { number: 9, shortName: "SVal", fullName: "Sprint Validator", group: "SPEC", mode: "CONVERSA", cost: 4.475, duration: "14m 30s", model: "opus", barColor: "bg-[#d97706]" },
  { number: 10, shortName: "Code", fullName: "Coder", group: "EXECUTION", mode: "LOOP", cost: 21.394, duration: "1h 08m", model: "opus", barColor: "bg-[#f97316]" },
  { number: 11, shortName: "Eval", fullName: "Evaluator", group: "EXECUTION", mode: "LOOP", cost: 0.141, duration: "3m 12s", model: "zai", barColor: "bg-[#3b82f6]" },
];

const SPRINTS: SprintItem[] = [
  { id: "S1", title: "Fundação de Domínio e Contratos", tasks: "6/6 tarefas", duration: "12m 10s", cost: "$2.840", status: "concluído" },
  { id: "S2", title: "Camada de Portas e Adaptadores", tasks: "5/5 tarefas", duration: "15m 42s", cost: "$3.610", status: "concluído" },
  { id: "S3", title: "Guard e Isolamento de Caminhos", tasks: "7/7 tarefas", duration: "18m 05s", cost: "$4.120", status: "concluído" },
  { id: "S4", title: "Motor ACP e Sandbox Docker", tasks: "4/4 tarefas", duration: "14m 28s", cost: "$3.190", status: "concluído" },
  { id: "S5", title: "Integração de Diff e Aprovação", tasks: "6/6 tarefas", duration: "11m 50s", cost: "$2.950", status: "concluído" },
  { id: "S6", title: "Métricas, Logs e Redator", tasks: "5/5 tarefas", duration: "10m 15s", cost: "$2.480", status: "concluído" },
  { id: "S7", title: "Validação Final e Testes Unitários", tasks: "8/8 tarefas", duration: "13m 30s", cost: "$2.204", status: "concluído" },
];

const INITIAL_CHAT_LOGS: ChatLogItem[] = [
  { id: "c1", role: "system", phase: "Fase 1 · Map", time: "14:02", content: "Mapeamento estrutural concluído em /Users/.../agent-smith. 42 módulos indexados." },
  { id: "c2", role: "agent", phase: "Fase 7 · Enrich", time: "14:48", content: "SPEC enriquecida com contratos de borda, tratamento de erro { code, cause, action } e critérios de aceite." },
  { id: "c3", role: "agent", phase: "Fase 10 · Coder", time: "16:04", content: "7 sprints executados em loop controlado. Todos os diffs aprovados no Guard sem violações." },
  { id: "c4", role: "system", phase: "Fase 11 · Eval", time: "16:31", content: "Avaliação final concluída: 23/23 fases aprovadas (100% Pass Rate)." },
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
  { label: "CUSTO TOTAL", value: "$41.111", sub: "Cloud: $40.969 / Z.ai: $0.141", icon: DollarSign, highlight: false },
  { label: "DURAÇÃO TOTAL", value: "2h 29min", sub: "", icon: Clock, highlight: false },
  { label: "TOTAL ROUNDS", value: "14", sub: "14 execuções de loop", icon: RefreshCw, highlight: false },
  { label: "PASS RATE", value: "100%", sub: "23/23 fases", icon: TrendingUp, highlight: true },
  { label: "TOTAL TOKENS", value: "29.40M", sub: "In: 28.87M / Out: 528.5K", icon: Cpu, highlight: false },
  { label: "API REQUESTS", value: "546", sub: "799 tool uses", icon: Activity, highlight: false },
];

const PIPELINE_TABS: { id: PipelineTab; label: string; icon: typeof MessageSquare }[] = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "sprints", label: "Sprints", icon: GitBranch },
  { id: "metrics", label: "Métricas", icon: BarChart3 },
];

export function PipelineView() {
  const [activeTab, setActiveTab] = useState<PipelineTab>("metrics");
  const [selectedStageNum, setSelectedStageNum] = useState<number | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [pipelineName, setPipelineName] = useState("Smith2");
  const [repoPath, setRepoPath] = useState("/Users/macbook2015/Desktop/agent-smith-...");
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
            <div className="col-span-2 text-center">REVIEW</div>
            <div className="col-span-1 text-center">EVIDENCE</div>
            <div className="col-span-1 text-center">DECISION</div>
            <div className="col-span-5 text-center">SPEC</div>
            <div className="col-span-2 text-center">EXECUTION</div>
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

          {/* Sprint badges row */}
          <div className="flex items-center gap-1.5 mt-2.5">
            {SPRINTS.map((sprint) => (
              <button
                key={sprint.id}
                type="button"
                onClick={() => setActiveTab("sprints")}
                className="px-2.5 py-1 rounded border border-[#1f3d28] bg-[#0f2416] hover:border-[#22c55e]/60 text-[#4ade80] text-[11px] font-mono flex flex-col items-center leading-tight transition-colors cursor-pointer"
              >
                <span>{sprint.id}</span>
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
                {selectedStage.number === 7 ? "16m 47s" : selectedStage.duration}
              </span>
              <span className="text-xs font-mono text-[#e5e5e5]">
                ${selectedStage.number === 7 ? "12.727" : selectedStage.cost.toFixed(3)}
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
            <div className="text-xs text-[#777777]">Pipeline concluído</div>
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
                Quanto custou cada etapa do architecture review (Map, Triage, Diagnóstico, Decisão, Spec, Plan, Code, Eval)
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

        {activeTab === "sprints" && (
          <div className="max-w-5xl mx-auto space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Sprints de Execução
              </h2>
              <p className="text-xs text-[#777777] mt-0.5">
                7 sprints concluídos na fase de implementação.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SPRINTS.map((sprint) => (
                <div key={sprint.id} className="bg-[#141414] border border-[#242424] rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="px-2.5 py-1 rounded bg-[#0f2416] border border-[#1f3d28] text-[#4ade80] text-xs font-mono shrink-0">{sprint.id}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">{sprint.title}</div>
                      <div className="text-xs text-[#777777] mt-0.5">{sprint.tasks} · {sprint.duration}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono text-[#e5e5e5]">{sprint.cost}</div>
                    <div className="text-[11px] text-[#22c55e] mt-0.5">{sprint.status}</div>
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
