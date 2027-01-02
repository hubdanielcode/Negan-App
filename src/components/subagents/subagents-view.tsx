"use client";

import { useMemo, useState } from "react";
import {
  Bot,
  ChevronDown,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

type AgentCategory = "workflow" | "library";

interface SubAgentItem {
  id: string;
  name: string;
  provider: string;
  model: string;
  description: string;
  tools: string[];
  effort: string;
  thinking: string;
  category: AgentCategory;
  enabled: boolean;
}

const INITIAL_AGENTS: SubAgentItem[] = [
  {
    id: "arch-mapper",
    name: "Architecture Mapper",
    provider: "Anthropic",
    model: "claude-opus-4-8",
    description:
      "Fase 1 do pipeline architecture-review: zoom-out de uma codebase. Mapeia modules top-level, fluxos, vocabulario de dominio e hotspots. Produz MD + JSON.",
    tools: ["Read", "Glob", "Grep", "Bash", "Write", "+1"],
    effort: "max",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "arch-triage",
    name: "Architecture Target Triage",
    provider: "Anthropic",
    model: "claude-opus-4-8",
    description:
      "Fase 2 do pipeline architecture-review: le o Map e propoe candidatos numerados de aprofundamento. Recomenda 1 e aguarda escolha do usuario.",
    tools: ["Read", "Glob", "Grep", "Bash", "Write", "+1"],
    effort: "max",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "arch-diagnostician",
    name: "Architecture Diagnostician",
    provider: "Anthropic",
    model: "claude-opus-4-8",
    description:
      "Fase 3 do pipeline architecture-review: recebe candidato escolhido e prova a friccao com evidencias do codigo. Identifica causa raiz arquitetural, classifica dependencias.",
    tools: ["Read", "Glob", "Grep", "Bash", "Write", "+1"],
    effort: "max",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "arch-interviewer",
    name: "Architecture Decision Interviewer",
    provider: "Anthropic",
    model: "claude-opus-4-8",
    description:
      "Fase 4 do pipeline architecture-review: entrevista pergunta-a-pergunta. Cada decisao fechada vira append em decisions.md. Sugere fechar quando cobriu o essencial.",
    tools: ["Read", "Glob", "Grep", "Bash", "Write", "+1"],
    effort: "max",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "researcher",
    name: "Researcher",
    provider: "Anthropic",
    model: "claude-opus-4-8",
    description: "Pesquisa web, analise de documentos, sintese de informacao",
    tools: [],
    effort: "max",
    thinking: "adaptive",
    category: "library",
    enabled: true,
  },
  {
    id: "writer",
    name: "Writer",
    provider: "Anthropic",
    model: "claude-opus-4-8",
    description: "Redacao, emails, documentos, conteudo",
    tools: ["Read"],
    effort: "max",
    thinking: "enabled",
    category: "library",
    enabled: true,
  },
];

type TabKey = "all" | "workflow" | "library";

const TABS: { key: TabKey; label: string; count: number }[] = [
  { key: "all", label: "Todos", count: 129 },
  { key: "workflow", label: "Workflow", count: 68 },
  { key: "library", label: "Biblioteca", count: 61 },
];

export function SubAgentsView() {
  const [agents, setAgents] = useState<SubAgentItem[]>(INITIAL_AGENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModel, setSelectedModel] = useState("all");
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [isSyncing, setIsSyncing] = useState(false);

  const availableModels = useMemo(() => {
    const unique = Array.from(new Set(agents.map((agent) => agent.model)));
    return unique.sort();
  }, [agents]);

  const filteredAgents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return agents.filter((agent) => {
      if (activeTab !== "all" && agent.category !== activeTab) {
        return false;
      }
      if (selectedModel !== "all" && agent.model !== selectedModel) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        agent.name.toLowerCase().includes(query) ||
        agent.description.toLowerCase().includes(query) ||
        agent.model.toLowerCase().includes(query)
      );
    });
  }, [agents, activeTab, selectedModel, searchQuery]);

  function handleTogglePower(id: string) {
    setAgents((prev) =>
      prev.map((agent) =>
        agent.id === id ? { ...agent, enabled: !agent.enabled } : agent
      )
    );
  }

  function handleDeleteAgent(id: string) {
    setAgents((prev) => prev.filter((agent) => agent.id !== id));
  }

  function handleSync() {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 700);
  }

  return (
    <div className="min-h-full bg-[#0d0d0d] text-[#f5f5f5] px-8 py-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#f5f5f5]">
              SubAgents
            </h1>
            <p className="mt-0.5 text-sm text-[#737373]">
              Agentes especializados do Negan
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleSync}
              className="inline-flex items-center gap-2 rounded-lg border border-[#242424] bg-[#141414] px-3.5 py-2 text-sm font-medium text-[#e5e5e5] transition-colors hover:border-[#2e2e2e] hover:bg-[#1a1a1a] cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 text-[#a3a3a3] ${
                  isSyncing ? "animate-spin text-[#e58a08]" : ""
                }`}
              />
              <span>Sincronizar com orquestrador</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#e58a08] px-4 py-2 text-sm font-semibold text-[#0d0d0d] transition-colors hover:bg-[#f59e0b] cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Novo Agente</span>
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar por nome ou descrição..."
              aria-label="Buscar por nome ou descrição"
              className="w-full rounded-lg border border-[#242424] bg-[#141414] py-2.5 pl-10 pr-4 text-sm text-[#f5f5f5] placeholder:text-[#737373] outline-none transition-colors focus:border-[#3d3d3d]"
            />
          </div>

          <div className="relative shrink-0">
            <select
              value={selectedModel}
              onChange={(event) => setSelectedModel(event.target.value)}
              aria-label="Filtrar por modelo"
              className="w-full sm:w-48 appearance-none rounded-lg border border-[#242424] bg-[#141414] py-2.5 pl-3.5 pr-9 text-sm text-[#e5e5e5] outline-none transition-colors hover:border-[#2e2e2e] focus:border-[#3d3d3d] cursor-pointer"
            >
              <option value="all">Todos os modelos</option>
              {availableModels.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5 flex items-center gap-6 border-b border-[#242424]">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#e58a08] text-[#f5f5f5]"
                    : "border-transparent text-[#737373] hover:text-[#a3a3a3]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs ${
                    isActive ? "text-[#e58a08]" : "text-[#737373]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2-column grid of agent cards */}
        {filteredAgents.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#242424] bg-[#141414] p-8 text-center">
            <p className="text-sm text-[#a3a3a3]">
              Nenhum agente encontrado para os filtros atuais.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredAgents.map((agent) => (
              <article
                key={agent.id}
                className={`flex flex-col justify-between gap-3.5 rounded-xl border border-[#242424] bg-[#141414] p-5 transition-all hover:border-[#2e2e2e] ${
                  agent.enabled ? "opacity-100" : "opacity-55"
                }`}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#3d2a12]/60 bg-[#261b0e]">
                      <Bot className="h-5 w-5 text-[#e58a08]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[15px] font-semibold leading-snug text-[#f5f5f5]">
                          {agent.name}
                        </h2>
                        <span className="rounded-md bg-[#d97706] px-2 py-0.5 text-[11px] font-semibold leading-tight text-white">
                          {agent.provider}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-[#737373]">
                        {agent.model}
                      </p>
                    </div>
                  </div>

                  {/* Top-right action icons */}
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleTogglePower(agent.id)}
                      title={agent.enabled ? "Desativar agente" : "Ativar agente"}
                      aria-label={
                        agent.enabled ? "Desativar agente" : "Ativar agente"
                      }
                      aria-pressed={agent.enabled}
                      className={`rounded-md p-1.5 transition-colors hover:bg-[#1f1f1f] cursor-pointer ${
                        agent.enabled
                          ? "text-[#737373] hover:text-[#22c55e]"
                          : "text-[#ef4444] hover:text-[#f87171]"
                      }`}
                    >
                      <Power className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Editar agente"
                      aria-label="Editar agente"
                      className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#1f1f1f] hover:text-[#f5f5f5] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAgent(agent.id)}
                      title="Remover agente"
                      aria-label="Remover agente"
                      className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#1f1f1f] hover:text-[#ef4444] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Description */}
                <p className="text-[13px] leading-relaxed text-[#a3a3a3]">
                  {agent.description}
                </p>

                {/* Tool chips */}
                {agent.tools.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {agent.tools.map((tool) => (
                      <span
                        key={`${agent.id}-${tool}`}
                        className="rounded-md border border-[#2a2a2a] bg-[#1c1c1c] px-2 py-0.5 font-mono text-[11px] text-[#a3a3a3]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer */}
                <div className="pt-0.5 font-mono text-[11px] text-[#737373]">
                  <span>Effort: {agent.effort}</span>
                  <span className="mx-2 text-[#3d3d3d]">|</span>
                  <span>Thinking: {agent.thinking}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
