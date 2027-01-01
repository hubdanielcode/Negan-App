"use client";

import {
  BookOpen,
  Bot,
  Brain,
  Clock,
  Code2,
  FileText,
  Flame,
  FolderGit2,
  GitBranch,
  Kanban,
  KeyRound,
  MessageSquare,
  Radio,
  Server,
  Settings,
  Workflow,
  Zap,
} from "lucide-react";

/* - Tipos - */

export type NavIconName =
  | "chat"
  | "codigo"
  | "logs"
  | "codeburn"
  | "vault"
  | "settings"
  | "subagents"
  | "skills"
  | "kanban"
  | "mcp"
  | "scheduler"
  | "canais"
  | "conhecimento"
  | "pipeline"
  | "workflows"
  | "repositorios"
  | "cerebro";

/* - Mapa de Ícones da Navegação - */

export function NavIcon({ name }: { name: NavIconName }) {
  const props = { className: "nav-icon", size: 16, strokeWidth: 1.75, "aria-hidden": true };

  switch (name) {
    case "chat":
      return <MessageSquare {...props} />;

    case "codigo":
      return <Code2 {...props} />;

    case "logs":
      return <FileText {...props} />;

    case "codeburn":
      return <Flame {...props} />;

    case "vault":
      return <KeyRound {...props} />;

    case "settings":
      return <Settings {...props} />;

    case "subagents":
      return <Bot {...props} />;

    case "skills":
      return <Zap {...props} />;

    case "kanban":
      return <Kanban {...props} />;

    case "mcp":
      return <Server {...props} />;

    case "scheduler":
      return <Clock {...props} />;

    case "canais":
      return <Radio {...props} />;

    case "conhecimento":
      return <BookOpen {...props} />;

    case "pipeline":
      return <GitBranch {...props} />;

    case "workflows":
      return <Workflow {...props} />;

    case "repositorios":
      return <FolderGit2 {...props} />;

    case "cerebro":
      return <Brain {...props} />;
  }
}
