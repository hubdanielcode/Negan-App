"use client";

import { useMemo, useState } from "react";
import {
  BookMarked, BookOpen, Calendar, FileText, FlaskConical, FolderKanban,
  Network, RotateCcw, Scale, Search, Settings, Upload, Users, X, ZoomIn, ZoomOut,
} from "lucide-react";

type NodeType = "entity" | "meeting" | "decision" | "project" | "reference";
type PrimaryTab = "documentos" | "upload" | "busca" | "benchmark" | "configuracoes" | "graph";
type GraphSubTab = "grafo" | "entidades" | "projetos" | "decisoes" | "reunioes" | "referencias" | "upload";

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  r: number;
  featured?: boolean;
  summary: string;
}

interface GraphEdge { source: string; target: string }

const NODE_COLORS: Record<NodeType, string> = {
  entity: "#d9651f",
  meeting: "#6b7280",
  decision: "#e58a08",
  project: "#f5f5f5",
  reference: "#6b7280",
};

const NODE_TYPE_LABELS: Record<NodeType, string> = {
  entity: "Entidade",
  meeting: "Reunião",
  decision: "Decisão",
  project: "Projeto",
  reference: "Referência",
};

const FEATURED_NODES: GraphNode[] = [
  { id: "claude-code", label: "Claude Code", type: "entity", x: 465, y: 248, r: 10, featured: true, summary: "Agente CLI para edição autônoma, leitura de contexto e execução controlada." },
  { id: "claude-sdk", label: "Claude Agent SDK", type: "entity", x: 562, y: 258, r: 9.5, featured: true, summary: "SDK oficial para orquestração de subagentes, ferramentas e sessões." },
  { id: "breno", label: "Breno (Poney)", type: "entity", x: 506, y: 404, r: 10, featured: true, summary: "Engenheiro principal e mantenedor da arquitetura Negan e fluxos IA." },
  { id: "agent-smith", label: "Agent Smith", type: "entity", x: 384, y: 446, r: 8.5, featured: true, summary: "Agente especializado em auditoria de segurança, Guard e revisão de diffs." },
  { id: "alfred", label: "Alfred (AI Assistant)", type: "entity", x: 660, y: 452, r: 9.5, featured: true, summary: "Assistente pessoal conectado ao grafo de conhecimento e agenda." },
  { id: "the-notte", label: "The Notte", type: "entity", x: 598, y: 540, r: 8.5, featured: true, summary: "Núcleo de automação web e extração estruturada de referências." },
];

const EXTRA_LABELS: Record<NodeType, string[]> = {
  entity: ["ACP Protocol", "Guard Engine", "Redator", "VaultPort", "OpenVSCode", "Prisma 7", "Docker Sandbox", "Auth.js JWT", "Electron Shell", "Codeburn", "Scheduler", "MCP Bridge"],
  meeting: ["Sync Arquitetura #14", "Review PoC ACP", "Alinhamento MVP", "Retro Sprint 04", "Planning Segurança", "Design Review UI", "Triage Guard", "Sessão OAuth PKCE", "Demo Sandbox", "Daily Engenharia", "Workshop Prompts", "Check-in Banco"],
  decision: ["ADR-008 Guard Fail-Closed", "ADR-011 Vinculação OAuth", "ADR-003 Monólito Modular", "ADR-005 RLS Lockdown", "ADR-012 Redator Obrigatório", "ADR-009 Sem Iframe", "ADR-014 Limite 500 Linhas", "ADR-007 Vitest Core", "ADR-010 Credential Manager", "ADR-015 Sem Supabase Auth", "ADR-006 Porta Aleatória", "ADR-013 Zod Externo"],
  project: ["Negan Desktop", "LionClaw Core", "PoC ACP Docker", "Editor Host", "Pipeline Diff", "Benchmark Suite", "Indexer Local", "Vault Adapter", "UI Obsidian", "Storage Sync", "CLI Runner", "Telemetry Local"],
  reference: ["Spec Fase 01", "Requisitos Fase 02", "Design Fase 03", "Guia Tailwind v4", "Docs Next.js 16", "RFC ACP v1", "OWASP Electron", "Prisma RLS Guide", "Bcrypt 72-byte Note", "CSP Strict Policy", "Zod Schema Patterns", "Vitest Best Practices"],
};

function buildGraphData() {
  const types: NodeType[] = ["entity", "meeting", "decision", "project", "reference"];
  const nodes: GraphNode[] = [
    ...FEATURED_NODES,
    { id: "hub-core", label: "Negan Knowledge Hub", type: "entity", x: 645, y: 342, r: 11, summary: "Nó central que conecta decisões arquiteturais, entidades e documentos do projeto." },
  ];
  const cx = 540;
  const cy = 355;

  for (let i = 0; i < 66; i++) {
    const type = types[i % types.length];
    const pool = EXTRA_LABELS[type];
    const angle = i * 2.39996 + (i % 3) * 0.14;
    const radius = 58 + ((i * 37) % 195);
    nodes.push({
      id: `n-${i}`,
      label: pool[Math.floor(i / types.length) % pool.length],
      type,
      x: Math.round(cx + Math.cos(angle) * radius * 1.12),
      y: Math.round(cy + Math.sin(angle) * radius * 0.96),
      r: type === "project" ? 4.2 + (i % 3) * 1.1 : 3.4 + (i % 4) * 1.1,
      summary: `${NODE_TYPE_LABELS[type]} vinculada ao grafo operacional e histórico do workspace.`,
    });
  }

  const edges: GraphEdge[] = [];
  const featuredIds = FEATURED_NODES.map((n) => n.id);
  for (let i = 0; i < featuredIds.length; i++) {
    edges.push({ source: featuredIds[i], target: "hub-core" });
    edges.push({ source: featuredIds[i], target: featuredIds[(i + 1) % featuredIds.length] });
  }
  for (let i = 7; i < nodes.length; i++) {
    const node = nodes[i];
    const targetB = nodes[7 + ((i * 11 + 5) % (nodes.length - 7))];
    const targetC = nodes[7 + ((i * 17 + 2) % (nodes.length - 7))];
    edges.push({ source: node.id, target: nodes[(i * 7 + 3) % 7].id });
    if (targetB.id !== node.id) edges.push({ source: node.id, target: targetB.id });
    if (i % 2 === 0 && targetC.id !== node.id) edges.push({ source: node.id, target: targetC.id });
  }

  const orbitals: Array<{ x: number; y: number; r: number }> = [];
  const addArc = (count: number, start: number, step: number, rx: number, ry: number) => {
    for (let i = 0; i < count; i++) {
      const a = start + i * step;
      orbitals.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, r: i % 3 === 0 ? 2.3 : 1.7 });
    }
  };
  addArc(11, -1.15, 0.085, 292, 280);
  addArc(8, 2.45, 0.095, 298, 285);
  addArc(7, 0.68, 0.09, 295, 282);

  return { nodes, edges, orbitals };
}

const PRIMARY_TABS: Array<{ id: PrimaryTab; label: string; icon: typeof FileText }> = [
  { id: "documentos", label: "Documentos", icon: FileText },
  { id: "upload", label: "Upload", icon: Upload },
  { id: "busca", label: "Busca", icon: Search },
  { id: "benchmark", label: "Benchmark", icon: FlaskConical },
  { id: "configuracoes", label: "Configurações", icon: Settings },
  { id: "graph", label: "Graph", icon: Network },
];

const GRAPH_SUB_TABS: Array<{ id: GraphSubTab; label: string; icon: typeof Network }> = [
  { id: "grafo", label: "Grafo", icon: Network },
  { id: "entidades", label: "Entidades", icon: Users },
  { id: "projetos", label: "Projetos", icon: FolderKanban },
  { id: "decisoes", label: "Decisões", icon: Scale },
  { id: "reunioes", label: "Reuniões", icon: Calendar },
  { id: "referencias", label: "Referências", icon: BookMarked },
  { id: "upload", label: "Upload", icon: Upload },
];

const LEGEND_TYPES: NodeType[] = ["entity", "meeting", "decision", "project", "reference"];
const SUBTAB_NODE_MAP: Record<Exclude<GraphSubTab, "grafo" | "upload">, NodeType> = {
  entidades: "entity",
  projetos: "project",
  decisoes: "decision",
  reunioes: "meeting",
  referencias: "reference",
};

const SAMPLE_DOCS = [
  { title: "Arquitetura-Negan-MVP.md", category: "Arquitetura", updated: "Hoje, 14:20", tokens: "4.2k tokens" },
  { title: "ADR-008-Guard-Fail-Closed.md", category: "Decisões", updated: "Ontem, 19:05", tokens: "1.8k tokens" },
  { title: "ACP-Docker-Sandbox-Protocol.md", category: "Infraestrutura", updated: "22 Out", tokens: "3.1k tokens" },
  { title: "VaultPort-Credential-Manager.md", category: "Segurança", updated: "20 Out", tokens: "2.4k tokens" },
];

export function KnowledgeView() {
  const { nodes, edges, orbitals } = useMemo(() => buildGraphData(), []);
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>("graph");
  const [graphSubTab, setGraphSubTab] = useState<GraphSubTab>("grafo");
  const [activeTypes, setActiveTypes] = useState<Record<NodeType, boolean>>({
    entity: true, meeting: true, decision: true, project: true, reference: true,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;
  const focusId = hoveredNodeId ?? selectedNodeId;

  const connectedToFocus = useMemo(() => {
    const set = new Set<string>();
    if (!focusId) return set;
    for (const edge of edges) {
      if (edge.source === focusId) set.add(edge.target);
      if (edge.target === focusId) set.add(edge.source);
    }
    return set;
  }, [edges, focusId]);

  const selectedConnections = useMemo(() => {
    if (!selectedNode) return [];
    const ids = new Set<string>();
    for (const edge of edges) {
      if (edge.source === selectedNode.id) ids.add(edge.target);
      if (edge.target === selectedNode.id) ids.add(edge.source);
    }
    return Array.from(ids).map((id) => nodeMap.get(id)).filter((n): n is GraphNode => Boolean(n)).slice(0, 6);
  }, [edges, nodeMap, selectedNode]);

  const subTabItems = useMemo(() => {
    if (graphSubTab === "grafo" || graphSubTab === "upload") return [];
    return nodes.filter((n) => n.type === SUBTAB_NODE_MAP[graphSubTab]);
  }, [graphSubTab, nodes]);

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
      active
        ? "border border-[#2e2e2e] bg-[#1a1a1a] text-[#f5f5f5]"
        : "border border-transparent text-[#8e8e93] hover:text-[#e5e5e5]"
    }`;

  return (
    <div className="flex h-full w-full flex-col bg-[#0d0d0d] text-[#f5f5f5] select-none">
      <header className="flex h-11 shrink-0 items-center gap-2.5 border-b border-[#242424] bg-[#121212] px-4">
        <BookOpen className="h-4 w-4 text-[#e58a08]" />
        <h1 className="text-sm font-semibold tracking-tight text-[#f5f5f5]">Conhecimento</h1>
      </header>

      <div className="flex shrink-0 items-center gap-1 border-b border-[#242424] bg-[#121212] px-4 py-2">
        {PRIMARY_TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => setPrimaryTab(id)} className={tabClass(primaryTab === id)}>
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {primaryTab === "graph" && (
        <div className="flex shrink-0 items-center gap-1 border-b border-[#242424] bg-[#101012] px-4 py-1.5">
          {GRAPH_SUB_TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setGraphSubTab(id)} className={tabClass(graphSubTab === id)}>
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {primaryTab === "graph" && graphSubTab === "grafo" && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#242424] bg-[#0f0f11] px-4 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {LEGEND_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setActiveTypes((p) => ({ ...p, [type]: !p[type] }))}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all ${
                  activeTypes[type]
                    ? "border-[#27272a] bg-[#18181b] text-[#e5e5e5] hover:border-[#3f3f46]"
                    : "border-[#1f1f23] bg-[#121214] text-[#52525b] opacity-60"
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: NODE_COLORS[type] }} />
                <span>{type}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6b7280]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="h-7 w-44 rounded-md border border-[#27272a] bg-[#141414] pl-8 pr-2.5 text-xs text-[#f5f5f5] placeholder-[#6b7280] focus:border-[#e58a08] focus:outline-none"
              />
            </div>
            {[
              { title: "Aumentar zoom", icon: ZoomIn, onClick: () => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2))) },
              { title: "Diminuir zoom", icon: ZoomOut, onClick: () => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2))) },
              { title: "Resetar visualização", icon: RotateCcw, onClick: () => { setZoom(1); setSearchQuery(""); setSelectedNodeId(null); } },
            ].map(({ title, icon: Icon, onClick }) => (
              <button
                key={title}
                type="button"
                title={title}
                onClick={onClick}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#27272a] bg-[#141414] text-[#a1a1aa] hover:border-[#3f3f46] hover:text-[#f5f5f5]"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="relative flex-1 overflow-hidden bg-[#09090b]">
        {primaryTab === "graph" && graphSubTab === "grafo" && (
          <>
            <svg viewBox="0 0 1080 680" className="h-full w-full cursor-grab active:cursor-grabbing" onClick={() => setSelectedNodeId(null)}>
              <g transform={`translate(${540 * (1 - zoom)}, ${340 * (1 - zoom)}) scale(${zoom})`} style={{ transition: "transform 160ms ease-out" }}>
                {orbitals.map((dot, idx) => (
                  <circle key={`orb-${idx}`} cx={dot.x} cy={dot.y} r={dot.r} fill="#d9651f" opacity={0.75} />
                ))}
                {edges.map((edge, idx) => {
                  const s = nodeMap.get(edge.source);
                  const t = nodeMap.get(edge.target);
                  if (!s || !t || !activeTypes[s.type] || !activeTypes[t.type]) return null;
                  const hi = focusId !== null && (edge.source === focusId || edge.target === focusId);
                  return (
                    <line
                      key={`edge-${idx}`}
                      x1={s.x} y1={s.y} x2={t.x} y2={t.y}
                      stroke={hi ? "rgba(229, 138, 8, 0.55)" : "rgba(255, 255, 255, 0.12)"}
                      strokeWidth={hi ? 1.3 : 0.75}
                    />
                  );
                })}
                {nodes.map((node) => {
                  if (!activeTypes[node.type]) return null;
                  const matches = normalizedQuery.length > 0 && node.label.toLowerCase().includes(normalizedQuery);
                  const isFocused = focusId === node.id;
                  const dimmed = (normalizedQuery.length > 0 && !matches) || (focusId !== null && !isFocused && !connectedToFocus.has(node.id));
                  return (
                    <g
                      key={node.id}
                      style={{ cursor: "pointer", opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease" }}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                      onClick={(e) => { e.stopPropagation(); setSelectedNodeId((p) => (p === node.id ? null : node.id)); }}
                    >
                      {(isFocused || matches) && (
                        <circle cx={node.x} cy={node.y} r={node.r + 5} fill="none" stroke="#e58a08" strokeWidth={1.5} opacity={0.85} />
                      )}
                      <circle cx={node.x} cy={node.y} r={node.r} fill={NODE_COLORS[node.type]} />
                      {(node.featured || isFocused || matches) && (
                        <text x={node.x + node.r + 6} y={node.y + 3.5} fill="#f5f5f5" fontSize={node.featured ? 11.5 : 10.5} fontWeight={node.featured ? 600 : 500} className="pointer-events-none">
                          {node.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>

            {selectedNode && (
              <div className="absolute right-4 top-4 w-72 rounded-lg border border-[#2e2e2e] bg-[#141414]/95 p-3.5 shadow-xl backdrop-blur-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: NODE_COLORS[selectedNode.type] }} />
                    <h2 className="text-xs font-semibold text-[#f5f5f5]">{selectedNode.label}</h2>
                  </div>
                  <button type="button" onClick={() => setSelectedNodeId(null)} className="rounded p-0.5 text-[#8e8e93] hover:bg-[#242424] hover:text-[#f5f5f5]">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="mt-1 inline-block rounded bg-[#1f1f23] px-1.5 py-0.5 text-[10px] font-medium text-[#a1a1aa]">
                  {NODE_TYPE_LABELS[selectedNode.type]}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#a1a1aa]">{selectedNode.summary}</p>
                <div className="mt-3 border-t border-[#242424] pt-2.5">
                  <p className="mb-1.5 text-[11px] font-medium text-[#8e8e93]">Conexões ({selectedConnections.length})</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedConnections.map((conn) => (
                      <button
                        key={conn.id}
                        type="button"
                        onClick={() => setSelectedNodeId(conn.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#27272a] bg-[#1a1a1a] px-2 py-0.5 text-[11px] text-[#e5e5e5] hover:border-[#e58a08]"
                      >
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: NODE_COLORS[conn.type] }} />
                        <span>{conn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-[#27272a] bg-[#141414]/90 px-3 py-1 font-mono text-[11px] text-[#8e8e93]">
              242 notas &nbsp; 1519 conexões
            </div>
          </>
        )}

        {primaryTab === "graph" && graphSubTab !== "grafo" && graphSubTab !== "upload" && (
          <div className="h-full overflow-y-auto p-5">
            <div className="mx-auto max-w-4xl">
              <h2 className="mb-3 text-sm font-semibold text-[#f5f5f5]">
                {GRAPH_SUB_TABS.find((t) => t.id === graphSubTab)?.label} ({subTabItems.length})
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {subTabItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => { setGraphSubTab("grafo"); setSelectedNodeId(item.id); }}
                    className="flex flex-col items-start rounded-lg border border-[#242424] bg-[#141414] p-3 text-left transition-colors hover:border-[#e58a08]/60"
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: NODE_COLORS[item.type] }} />
                      <span className="text-xs font-semibold text-[#f5f5f5]">{item.label}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11px] text-[#8e8e93]">{item.summary}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {(primaryTab === "upload" || (primaryTab === "graph" && graphSubTab === "upload")) && (
          <div className="flex h-full items-center justify-center p-6">
            <div className="w-full max-w-md rounded-xl border border-dashed border-[#2e2e2e] bg-[#121212] p-8 text-center">
              <Upload className="mx-auto h-8 w-8 text-[#e58a08]" />
              <h2 className="mt-3 text-sm font-semibold text-[#f5f5f5]">Importar Notas e Documentos</h2>
              <p className="mt-1 text-xs text-[#8e8e93]">
                Arraste arquivos Markdown, PDF ou JSON para indexar no grafo de conhecimento.
              </p>
              <button type="button" className="mt-4 rounded-md bg-[#e58a08] px-3.5 py-1.5 text-xs font-semibold text-[#0d0d0d] hover:bg-[#f97316]">
                Selecionar arquivos
              </button>
            </div>
          </div>
        )}

        {primaryTab === "documentos" && (
          <div className="h-full overflow-y-auto p-5">
            <div className="mx-auto max-w-3xl space-y-2">
              {SAMPLE_DOCS.map((doc) => (
                <div key={doc.title} className="flex items-center justify-between rounded-lg border border-[#242424] bg-[#141414] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-[#e58a08]" />
                    <div>
                      <p className="text-xs font-semibold text-[#f5f5f5]">{doc.title}</p>
                      <p className="text-[11px] text-[#8e8e93]">{doc.category} · {doc.updated}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[#a1a1aa]">{doc.tokens}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {primaryTab === "busca" && (
          <div className="h-full overflow-y-auto p-5">
            <div className="mx-auto max-w-2xl">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar notas, entidades ou decisões semânticas..."
                  className="h-9 w-full rounded-lg border border-[#27272a] bg-[#141414] pl-9 pr-3 text-xs text-[#f5f5f5] placeholder-[#6b7280] focus:border-[#e58a08] focus:outline-none"
                />
              </div>
              <div className="mt-4 space-y-2">
                {nodes.filter((n) => !normalizedQuery || n.label.toLowerCase().includes(normalizedQuery)).slice(0, 8).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => { setPrimaryTab("graph"); setGraphSubTab("grafo"); setSelectedNodeId(n.id); }}
                    className="flex w-full items-center justify-between rounded-lg border border-[#242424] bg-[#141414] px-3.5 py-2.5 text-left hover:border-[#e58a08]/60"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: NODE_COLORS[n.type] }} />
                      <span className="text-xs font-medium text-[#f5f5f5]">{n.label}</span>
                    </div>
                    <span className="text-[11px] text-[#8e8e93]">{NODE_TYPE_LABELS[n.type]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {primaryTab === "benchmark" && (
          <div className="h-full overflow-y-auto p-5">
            <div className="mx-auto grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: "Recall@5", value: "94,2%", detail: "Busca híbrida vetorial + grafo" },
                { label: "Latência Média", value: "38 ms", detail: "Consultas locais em 242 notas" },
                { label: "Precisão de Links", value: "98,6%", detail: "1519 conexões validadas" },
              ].map((m) => (
                <div key={m.label} className="rounded-lg border border-[#242424] bg-[#141414] p-4">
                  <p className="text-[11px] text-[#8e8e93]">{m.label}</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#e58a08]">{m.value}</p>
                  <p className="mt-1 text-[11px] text-[#a1a1aa]">{m.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {primaryTab === "configuracoes" && (
          <div className="h-full overflow-y-auto p-5">
            <div className="mx-auto max-w-2xl space-y-3 rounded-lg border border-[#242424] bg-[#141414] p-4">
              <h2 className="text-xs font-semibold text-[#f5f5f5]">Indexação do Grafo</h2>
              <div className="flex items-center justify-between border-t border-[#242424] pt-3 text-xs">
                <span className="text-[#a1a1aa]">Reindexação automática ao salvar notas</span>
                <span className="rounded bg-[#22c55e]/15 px-2 py-0.5 text-[11px] font-medium text-[#22c55e]">Ativo</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#242424] pt-3 text-xs">
                <span className="text-[#a1a1aa]">Modelo de embeddings local</span>
                <span className="font-mono text-[11px] text-[#f5f5f5]">text-embedding-3-small</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
