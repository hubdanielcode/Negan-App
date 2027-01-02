export type NodeType = "entity" | "meeting" | "decision" | "project" | "reference";
export type PrimaryTab = "documentos" | "upload" | "busca" | "benchmark" | "configuracoes" | "graph";
export type GraphSubTab = "grafo" | "entidades" | "projetos" | "decisoes" | "reunioes" | "referencias" | "upload";

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  r: number;
  featured?: boolean;
  summary: string;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface KnowledgeDocItem {
  title: string;
  category: string;
  updated: string;
  ref: string;
}

export const NODE_COLORS: Record<NodeType, string> = {
  entity: "#d9651f",
  meeting: "#6b7280",
  decision: "#e58a08",
  project: "#f5f5f5",
  reference: "#6b7280",
};

export const NODE_TYPE_LABELS: Record<NodeType, string> = {
  entity: "Entidade",
  meeting: "Reunião",
  decision: "Decisão",
  project: "Projeto",
  reference: "Referência",
};

export const LEGEND_TYPES: NodeType[] = ["entity", "meeting", "decision", "project", "reference"];

export const SUBTAB_NODE_MAP: Record<Exclude<GraphSubTab, "grafo" | "upload">, NodeType> = {
  entidades: "entity",
  projetos: "project",
  decisoes: "decision",
  reunioes: "meeting",
  referencias: "reference",
};
