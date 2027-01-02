"use client";

import { useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Calendar,
  FileText,
  FlaskConical,
  FolderKanban,
  Network,
  RotateCcw,
  Scale,
  Search,
  Settings,
  Upload,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { buildGraphData, NEGAN_DOCS } from "./knowledge-graph-data";
import {
  LEGEND_TYPES,
  NODE_COLORS,
  NODE_TYPE_LABELS,
  SUBTAB_NODE_MAP,
  type GraphNode,
  type GraphSubTab,
  type NodeType,
  type PrimaryTab,
} from "./knowledge-types";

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

export function KnowledgeView() {
  const { nodes, edges, orbitals } = useMemo(() => buildGraphData(), []);
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>("graph");
  const [graphSubTab, setGraphSubTab] = useState<GraphSubTab>("grafo");
  const [activeTypes, setActiveTypes] = useState<Record<NodeType, boolean>>({
    entity: true,
    meeting: true,
    decision: true,
    project: true,
    reference: true,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const selectedNode = selectedNodeId ? (nodeMap.get(selectedNodeId) ?? null) : null;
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
    return Array.from(ids)
      .map((id) => nodeMap.get(id))
      .filter((n): n is GraphNode => Boolean(n))
      .slice(0, 6);
  }, [edges, nodeMap, selectedNode]);

  const subTabItems = useMemo(() => {
    if (graphSubTab === "grafo" || graphSubTab === "upload") return [];
    return nodes.filter((n) => n.type === SUBTAB_NODE_MAP[graphSubTab]);
  }, [graphSubTab, nodes]);

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
      active ? "border border-[#2e2e2e] bg-[#1a1a1a] text-[#f5f5f5]" : "border border-transparent text-[#8e8e93] hover:text-[#e5e5e5]"
    }`;

  return (
    <div className="flex h-full w-full flex-col bg-[#0d0d0d] text-[#f5f5f5] select-none">
      <header className="flex h-11 shrink-0 items-center gap-2.5 border-b border-[#242424] bg-[#121212] px-4">
        <BookOpen className="h-4 w-4 text-[#e58a08]" />
        <h1 className="text-sm font-semibold tracking-tight text-[#f5f5f5]">Conhecimento</h1>
      </header>

      <div className="flex shrink-0 items-center gap-1 border-b border-[#242424] bg-[#121212] px-4 py-2">
        {PRIMARY_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setPrimaryTab(id)}
            className={tabClass(primaryTab === id)}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {primaryTab === "graph" && (
        <div className="flex shrink-0 items-center gap-1 border-b border-[#242424] bg-[#101012] px-4 py-1.5">
          {GRAPH_SUB_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setGraphSubTab(id)}
              className={tabClass(graphSubTab === id)}
            >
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
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: NODE_COLORS[type] }}
                />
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
              {
                title: "Resetar visualização",
                icon: RotateCcw,
                onClick: () => {
                  setZoom(1);
                  setSearchQuery("");
                  setSelectedNodeId(null);
                },
              },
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
            <svg
              viewBox="0 0 1080 680"
              className="h-full w-full cursor-grab active:cursor-grabbing"
              onClick={() => setSelectedNodeId(null)}
            >
              <g
                transform={`translate(${540 * (1 - zoom)}, ${340 * (1 - zoom)}) scale(${zoom})`}
                style={{ transition: "transform 160ms ease-out" }}
              >
                {orbitals.map((dot, idx) => (
                  <circle
                    key={`orb-${idx}`}
                    cx={dot.x}
                    cy={dot.y}
                    r={dot.r}
                    fill="#d9651f"
                    opacity={0.7}
                  />
                ))}
                {edges.map((edge, idx) => {
                  const s = nodeMap.get(edge.source);
                  const t = nodeMap.get(edge.target);
                  if (!s || !t || !activeTypes[s.type] || !activeTypes[t.type]) return null;
                  const hi = focusId !== null && (edge.source === focusId || edge.target === focusId);
                  return (
                    <line
                      key={`edge-${idx}`}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId((p) => (p === node.id ? null : node.id));
                      }}
                    >
                      {(isFocused || matches) && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={node.r + 5}
                          fill="none"
                          stroke="#e58a08"
                          strokeWidth={1.5}
                          opacity={0.85}
                        />
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.r}
                        fill={NODE_COLORS[node.type]}
                      />
                      {(node.featured || isFocused || matches) && (
                        <text
                          x={node.x + node.r + 6}
                          y={node.y + 3.5}
                          fill="#f5f5f5"
                          fontSize={node.featured ? 11.5 : 10.5}
                          fontWeight={node.featured ? 600 : 500}
                          className="pointer-events-none"
                        >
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
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: NODE_COLORS[selectedNode.type] }}
                    />
                    <h2 className="text-xs font-semibold text-[#f5f5f5]">{selectedNode.label}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="rounded p-0.5 text-[#8e8e93] hover:bg-[#242424] hover:text-[#f5f5f5]"
                  >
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
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: NODE_COLORS[conn.type] }}
                        />
                        <span>{conn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-[#27272a] bg-[#141414]/90 px-3 py-1 font-mono text-[11px] text-[#8e8e93]">
              {nodes.length} nós · {edges.length} conexões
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
                    onClick={() => {
                      setGraphSubTab("grafo");
                      setSelectedNodeId(item.id);
                    }}
                    className="flex flex-col items-start rounded-lg border border-[#242424] bg-[#141414] p-3 text-left transition-colors hover:border-[#e58a08]/60"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: NODE_COLORS[item.type] }}
                      />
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
              <h2 className="mt-3 text-sm font-semibold text-[#f5f5f5]">Importar Documentação do Projeto</h2>
              <p className="mt-1 text-xs text-[#8e8e93]">Adicione ADRs, especificações Markdown ou notas técnicas para indexar no grafo do Negan.</p>
              <button
                type="button"
                className="mt-4 rounded-md bg-[#e58a08] px-3.5 py-1.5 text-xs font-semibold text-[#0d0d0d] hover:bg-[#f97316]"
              >
                Selecionar arquivos
              </button>
            </div>
          </div>
        )}

        {primaryTab === "documentos" && (
          <div className="h-full overflow-y-auto p-5">
            <div className="mx-auto max-w-3xl space-y-2">
              {NEGAN_DOCS.map((doc) => (
                <div
                  key={doc.title}
                  className="flex items-center justify-between rounded-lg border border-[#242424] bg-[#141414] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-[#e58a08]" />
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#f5f5f5]">{doc.title}</p>
                      <p className="text-[11px] text-[#8e8e93]">
                        {doc.category} · {doc.updated}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[#a1a1aa]">{doc.ref}</span>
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
                  placeholder="Buscar módulos, ADRs, regras ou documentos do Negan..."
                  className="h-9 w-full rounded-lg border border-[#27272a] bg-[#141414] pl-9 pr-3 text-xs text-[#f5f5f5] placeholder-[#6b7280] focus:border-[#e58a08] focus:outline-none"
                />
              </div>
              <div className="mt-4 space-y-2">
                {nodes
                  .filter((n) => !normalizedQuery || n.label.toLowerCase().includes(normalizedQuery))
                  .slice(0, 10)
                  .map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setPrimaryTab("graph");
                        setGraphSubTab("grafo");
                        setSelectedNodeId(n.id);
                      }}
                      className="flex w-full items-center justify-between rounded-lg border border-[#242424] bg-[#141414] px-3.5 py-2.5 text-left hover:border-[#e58a08]/60"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: NODE_COLORS[n.type] }}
                        />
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
                { label: "Nós Indexados", value: String(nodes.length), detail: "Entidades, ADRs, módulos e docs" },
                { label: "Conexões Ativas", value: String(edges.length), detail: "Dependências arquiteturais mapeadas" },
                { label: "ADRs Registrados", value: "0001–0013", detail: "Decisões validadas para o MVP" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-[#242424] bg-[#141414] p-4"
                >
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
              <h2 className="text-xs font-semibold text-[#f5f5f5]">Indexação do Grafo Negan</h2>
              <div className="flex items-center justify-between border-t border-[#242424] pt-3 text-xs">
                <span className="text-[#a1a1aa]">Exclusão de arquivos sensíveis (.env, *.pem, *.key)</span>
                <span className="rounded bg-[#22c55e]/15 px-2 py-0.5 text-[11px] font-medium text-[#22c55e]">Ativo</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#242424] pt-3 text-xs">
                <span className="text-[#a1a1aa]">Fontes indexadas</span>
                <span className="font-mono text-[11px] text-[#f5f5f5]">docs/, src/modules/, electron/, .agents/</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
