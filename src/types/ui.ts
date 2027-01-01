import type { NavigationIconName } from "@/components/ui/navigation-icon";

/* - Tipos de Navegação e Estado da UI - */

export type ViewId = "chat" | "codigo" | "logs" | "codeburn" | "vault" | "settings" | "soon";

export type ExecutionState = "idle" | "running" | "awaiting";

export type DiffDecision = "pending" | "approved" | "rejected";

export type EditorState = "ready" | "loading" | "unavailable";

export interface SoonItem {
  id: NavigationIconName;
  label: string;
  phase: "Fase 2" | "Fase 3";
}

/* - Itens do Menu - */

export const MVP_ITEMS: { id: Exclude<ViewId, "soon">; icon: NavigationIconName; label: string }[] = [
  { id: "chat", icon: "chat", label: "Chat" },
  { id: "codigo", icon: "codigo", label: "Código" },
  { id: "logs", icon: "logs", label: "Logs" },
  { id: "codeburn", icon: "codeburn", label: "Codeburn" },
  { id: "vault", icon: "vault", label: "Vault" },
  { id: "settings", icon: "settings", label: "Settings" },
];

export const SOON_ITEMS: SoonItem[] = [
  { id: "subagents", label: "SubAgents", phase: "Fase 2" },
  { id: "skills", label: "Skills", phase: "Fase 2" },
  { id: "kanban", label: "Kanban", phase: "Fase 2" },
  { id: "mcp", label: "MCP Servers", phase: "Fase 2" },
  { id: "scheduler", label: "Scheduler", phase: "Fase 2" },
  { id: "canais", label: "Canais", phase: "Fase 2" },
  { id: "conhecimento", label: "Conhecimento", phase: "Fase 2" },
  { id: "pipeline", label: "Pipeline", phase: "Fase 2" },
  { id: "workflows", label: "Workflows Dinâmicos", phase: "Fase 3" },
  { id: "repositorios", label: "Repositórios", phase: "Fase 3" },
  { id: "cerebro", label: "Cérebro", phase: "Fase 3" },
];

export const VIEW_TITLES: Record<Exclude<ViewId, "soon">, string> = {
  chat: "Chat",
  codigo: "Código (VS Code embutido)",
  logs: "Logs",
  codeburn: "Codeburn",
  vault: "Vault",
  settings: "Settings",
};
