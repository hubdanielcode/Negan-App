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
  badge: string;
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
    id: "code-reviewer",
    name: "Code Reviewer",
    badge: "Negan",
    model: "antigravity-acp",
    description:
      "Revisor independente (somente leitura) que audita alterações em src/ contra as Regras 01–11 e o GEMINI.md antes de concluir ou commitar.",
    tools: ["Read", "Grep", "Glob"],
    effort: "high",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "tester",
    name: "Tester",
    badge: "Negan",
    model: "antigravity-acp",
    description:
      "Escreve e valida testes unitários determinísticos com Vitest para Guard, Redator, limites, custo, schemas Zod e helpers.",
    tools: ["Read", "Write", "Bash"],
    effort: "high",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "commiter",
    name: "Commiter",
    badge: "Negan",
    model: "antigravity-acp",
    description:
      "Analisa alterações em stage, verifica segredos e gera mensagens no padrão Conventional Commits após confirmação.",
    tools: ["Read", "Bash"],
    effort: "medium",
    thinking: "enabled",
    category: "workflow",
    enabled: true,
  },
  {
    id: "research",
    name: "Research",
    badge: "Negan",
    model: "antigravity-acp",
    description:
      "Subagente somente leitura para explorar o monólito modular, ADRs e documentação técnica sem poluir o contexto principal.",
    tools: ["Read", "Grep", "Glob"],
    effort: "medium",
    thinking: "adaptive",
    category: "library",
    enabled: true,
  },
  {
    id: "browser",
    name: "Browser",
    badge: "Antigravity",
    model: "antigravity-acp",
    description:
      "Automação via Chrome DevTools para testar fluxos visuais, rotas locais e aplicações web renderizadas no navegador.",
    tools: ["Navigate", "Click", "Inspect"],
    effort: "medium",
    thinking: "adaptive",
    category: "library",
    enabled: true,
  },
  {
    id: "ai-architect",
    name: "AI Architect",
    badge: "Vercel",
    model: "gemini-hydrogen",
    description:
      "Especialista em arquitetura de aplicações de IA, padrões de agentes, fluxos duráveis e integração com servidores MCP.",
    tools: ["Read", "SearchDocs"],
    effort: "high",
    thinking: "enabled",
    category: "library",
    enabled: true,
  },
  {
    id: "deployment-expert",
    name: "Deployment Expert",
    badge: "Vercel",
    model: "gemini-hydrogen",
    description:
      "Especialista em pipelines de deploy, variáveis de ambiente, preview URLs, promoções e rollbacks na Vercel.",
    tools: ["Read", "CLI"],
    effort: "medium",
    thinking: "adaptive",
    category: "library",
    enabled: true,
  },
  {
    id: "performance-optimizer",
    name: "Performance Optimizer",
    badge: "Vercel",
    model: "gemini-hydrogen",
    description:
      "Otimização de Core Web Vitals, estratégias de renderização, cache, bundle size e carregamento em Next.js.",
    tools: ["Read", "Profile"],
    effort: "medium",
    thinking: "adaptive",
    category: "library",
    enabled: true,
  },
];

type TabKey = "all" | "workflow" | "library";

export function SubAgentsView() {
  const [agents, setAgents] = useState<SubAgentItem[]>(INITIAL_AGENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModel, setSelectedModel] = useState("all");
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [isSyncing, setIsSyncing] = useState(false);

  const tabs = useMemo(
    () => [
      { key: "all" as TabKey, label: "Todos", count: agents.length },
      {
        key: "workflow" as TabKey,
        label: "Workflow",
        count: agents.filter((agent) => agent.category === "workflow").length,
      },
      {
        key: "library" as TabKey,
        label: "Biblioteca",
        count: agents.filter((agent) => agent.category === "library").length,
      },
    ],
    [agents]
  );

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
          {tabs.map((tab) => {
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
                          {agent.badge}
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
