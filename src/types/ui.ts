import type { NavigationIconName } from "@/components/ui/navigation-icon";

/* - Tipos de Navegação e Estado da UI - */

export type ViewId =
  | "chat"
  | "subagents"
  | "skills"
  | "mcp"
  | "conhecimento"
  | "pipeline"
  | "cerebro"
  | "codigo"
  | "logs"
  | "codeburn"
  | "vault"
  | "settings"
  | "soon";

export type ExecutionState = "idle" | "running" | "awaiting";

export type DiffDecision = "pending" | "approved" | "rejected";

export type EditorState = "ready" | "loading" | "unavailable";

export interface SoonItem {
  id: NavigationIconName;
  label: string;
  phase: "Fase 2" | "Fase 3";
}

export interface NavItem {
  id: Exclude<ViewId, "soon"> | NavigationIconName;
  viewId: ViewId;
  icon: NavigationIconName;
  label: string;
  badge?: string;
  soonPhase?: "Fase 2" | "Fase 3";
}

/* - Itens do Menu (ordem fiel às referências) - */

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { id: "chat", viewId: "chat", icon: "chat", label: "Chat" },
  { id: "subagents", viewId: "subagents", icon: "subagents", label: "SubAgents" },
  { id: "skills", viewId: "skills", icon: "skills", label: "Skills" },
  { id: "mcp", viewId: "mcp", icon: "mcp", label: "MCP Servers" },
  { id: "scheduler", viewId: "soon", icon: "scheduler", label: "Scheduler", soonPhase: "Fase 2" },
  { id: "canais", viewId: "soon", icon: "canais", label: "Canais", soonPhase: "Fase 2" },
  { id: "conhecimento", viewId: "conhecimento", icon: "conhecimento", label: "Conhecimento" },
  { id: "pipeline", viewId: "pipeline", icon: "pipeline", label: "Pipeline" },
  { id: "workflows", viewId: "soon", icon: "workflows", label: "Workflows Dinâmicos", soonPhase: "Fase 3" },
  { id: "repositorios", viewId: "soon", icon: "repositorios", label: "Repositórios", soonPhase: "Fase 3" },
  { id: "cerebro", viewId: "cerebro", icon: "cerebro", label: "Cérebro" },
  { id: "codigo", viewId: "codigo", icon: "codigo", label: "Código" },
  { id: "logs", viewId: "logs", icon: "logs", label: "Logs" },
  { id: "codeburn", viewId: "codeburn", icon: "codeburn", label: "Codeburn" },
  { id: "vault", viewId: "vault", icon: "vault", label: "Vault" },
  { id: "settings", viewId: "settings", icon: "settings", label: "Settings" },
];

export const SOON_ITEMS: SoonItem[] = [
  { id: "skills", label: "Skills", phase: "Fase 2" },
  { id: "scheduler", label: "Scheduler", phase: "Fase 2" },
  { id: "canais", label: "Canais", phase: "Fase 2" },
  { id: "kanban", label: "Kanban", phase: "Fase 2" },
  { id: "workflows", label: "Workflows Dinâmicos", phase: "Fase 3" },
  { id: "repositorios", label: "Repositórios", phase: "Fase 3" },
];

export const VIEW_TITLES: Record<Exclude<ViewId, "soon">, string> = {
  chat: "Chat",
  subagents: "SubAgents",
  skills: "Skills",
  mcp: "MCP Servers",
  conhecimento: "Conhecimento",
  pipeline: "Pipeline",
  cerebro: "Cérebro",
  codigo: "Código (VS Code embutido)",
  logs: "Logs",
  codeburn: "Codeburn",
  vault: "Vault",
  settings: "Settings",
};
