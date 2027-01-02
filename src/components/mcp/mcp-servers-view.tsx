"use client";

import { useState } from "react";
import { ChevronDown, RefreshCw, Trash2, Wrench } from "lucide-react";

type IndexMode = "detailed" | "compact" | "disabled";

interface McpServerItem {
  id: string;
  name: string;
  slug: string;
  source: string;
  description: string;
  capabilities: string[];
  enabled: boolean;
  indexMode: IndexMode;
}

const INITIAL_SERVERS: McpServerItem[] = [
  {
    id: "figma",
    name: "Figma MCP",
    slug: "figma_figma",
    source: "MCP Server · Antigravity",
    description:
      "Inspeção de design, tokens, Code Connect, variáveis e geração de componentes/diagramas no Figma.",
    capabilities: ["Design Context", "Code Connect", "Variáveis", "Diagramas"],
    enabled: true,
    indexMode: "detailed",
  },
  {
    id: "gemini-api-docs",
    name: "Gemini API Docs",
    slug: "gemini-api_gemini-api-docs",
    source: "MCP Server · Antigravity",
    description:
      "Consulta atualizada à documentação oficial da Gemini API e SDKs (@google/genai, google-genai).",
    capabilities: ["Documentação", "SDKs", "Modelos", "Live API"],
    enabled: true,
    indexMode: "detailed",
  },
  {
    id: "supabase",
    name: "Supabase MCP",
    slug: "supabase_mcp",
    source: "MCP Server · Antigravity",
    description:
      "Gerenciamento de banco PostgreSQL, migrações, RLS e logs do projeto (uso restrito ao banco no Negan).",
    capabilities: ["PostgreSQL", "Migrações", "RLS", "Logs"],
    enabled: true,
    indexMode: "detailed",
  },
  {
    id: "vercel",
    name: "Vercel MCP",
    slug: "vercel-plugin_vercel",
    source: "MCP Server · Antigravity",
    description:
      "Deployments, projetos, variáveis de ambiente, logs de runtime, domínios e firewall na Vercel.",
    capabilities: ["Deployments", "Env Vars", "Runtime Logs", "Firewall"],
    enabled: true,
    indexMode: "detailed",
  },
];

export function McpServersView() {
  const [servers, setServers] = useState<McpServerItem[]>(INITIAL_SERVERS);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  function handleToggleServer(id: string) {
    setServers((prev) =>
      prev.map((server) =>
        server.id === id ? { ...server, enabled: !server.enabled } : server
      )
    );
  }

  function handleChangeIndexMode(id: string, indexMode: IndexMode) {
    setServers((prev) =>
      prev.map((server) =>
        server.id === id ? { ...server, indexMode } : server
      )
    );
  }

  function handleRefreshServer(id: string) {
    setRefreshingId(id);
    setTimeout(() => {
      setRefreshingId((current) => (current === id ? null : current));
    }, 650);
  }

  function handleDeleteServer(id: string) {
    setServers((prev) => prev.filter((server) => server.id !== id));
  }

  return (
    <div className="min-h-full bg-[#0d0d0d] px-6 py-6 text-[#f5f5f5]">
      <div className="mx-auto flex max-w-4xl flex-col gap-3.5">
        {servers.map((server) => (
          <article
            key={server.id}
            className="flex flex-col gap-3 rounded-xl border border-[#242424] bg-[#141414] px-5 py-4 transition-colors hover:border-[#2e2e2e]"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              {/* Left: Toggle + status dot + title/slug/command */}
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <div className="flex shrink-0 items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={server.enabled}
                    aria-label={`Alternar ${server.name}`}
                    onClick={() => handleToggleServer(server.id)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                      server.enabled
                        ? "border-[#22c55e] bg-[#14532d]"
                        : "border-[#3d3d3d] bg-[#262626]"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                        server.enabled
                          ? "translate-x-4 bg-[#22c55e]"
                          : "translate-x-0.5 bg-[#737373]"
                      }`}
                    />
                  </button>

                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      server.enabled ? "bg-[#22c55e]" : "bg-[#525252]"
                    }`}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h2 className="text-[15px] font-semibold text-[#f5f5f5]">
                      {server.name}
                    </h2>
                    <span className="font-mono text-xs text-[#737373]">
                      {server.slug}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        server.enabled
                          ? "bg-[#14532d]/60 text-[#22c55e]"
                          : "bg-[#262626] text-[#737373]"
                      }`}
                    >
                      {server.enabled ? "Conectado" : "Desativado"}
                    </span>
                  </div>

                  <p className="mt-1 font-mono text-xs text-[#737373]">
                    {server.source}
                  </p>

                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3a3a3]">
                    {server.description}
                  </p>
                </div>
              </div>

              {/* Right: Index mode select + action icons */}
              <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
                <div className="relative">
                  <select
                    value={server.indexMode}
                    onChange={(event) =>
                      handleChangeIndexMode(
                        server.id,
                        event.target.value as IndexMode
                      )
                    }
                    aria-label={`Modo de índice de ${server.name}`}
                    className="appearance-none rounded-lg border border-[#2e2e2e] bg-[#1a1a1a] py-1.5 pl-3 pr-8 text-xs text-[#e5e5e5] outline-none transition-colors hover:border-[#3d3d3d] focus:border-[#525252] cursor-pointer"
                  >
                    <option value="detailed">
                      Índice detalhado (1 linha/tool)
                    </option>
                    <option value="compact">Índice compacto (nomes)</option>
                    <option value="disabled">Desativado</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]" />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Ferramentas do servidor"
                    aria-label={`Ferramentas de ${server.name}`}
                    className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#1f1f1f] hover:text-[#f5f5f5] cursor-pointer"
                  >
                    <Wrench className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRefreshServer(server.id)}
                    title="Recarregar servidor"
                    aria-label={`Recarregar ${server.name}`}
                    className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#1f1f1f] hover:text-[#f5f5f5] cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${
                        refreshingId === server.id
                          ? "animate-spin text-[#22c55e]"
                          : ""
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteServer(server.id)}
                    title="Remover servidor"
                    aria-label={`Remover ${server.name}`}
                    className="rounded-md p-1.5 text-[#737373] transition-colors hover:bg-[#1f1f1f] hover:text-[#ef4444] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Capability chips */}
            {server.capabilities.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pl-0 md:pl-[62px]">
                {server.capabilities.map((capability) => (
                  <span
                    key={`${server.id}-${capability}`}
                    className="rounded-md border border-[#262626] bg-[#1a1a1a] px-2.5 py-0.5 font-mono text-[11px] text-[#a3a3a3]"
                  >
                    {capability}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
