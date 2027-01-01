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

export type NavigationIconName =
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

export function NavigationIcon({ name }: { name: NavigationIconName }) {
  const iconProperties = { className: "navigation-icon", size: 16, strokeWidth: 1.75, "aria-hidden": true };

  switch (name) {
    case "chat":
      return <MessageSquare {...iconProperties} />;

    case "codigo":
      return <Code2 {...iconProperties} />;

    case "logs":
      return <FileText {...iconProperties} />;

    case "codeburn":
      return <Flame {...iconProperties} />;

    case "vault":
      return <KeyRound {...iconProperties} />;

    case "settings":
      return <Settings {...iconProperties} />;

    case "subagents":
      return <Bot {...iconProperties} />;

    case "skills":
      return <Zap {...iconProperties} />;

    case "kanban":
      return <Kanban {...iconProperties} />;

    case "mcp":
      return <Server {...iconProperties} />;

    case "scheduler":
      return <Clock {...iconProperties} />;

    case "canais":
      return <Radio {...iconProperties} />;

    case "conhecimento":
      return <BookOpen {...iconProperties} />;

    case "pipeline":
      return <GitBranch {...iconProperties} />;

    case "workflows":
      return <Workflow {...iconProperties} />;

    case "repositorios":
      return <FolderGit2 {...iconProperties} />;

    case "cerebro":
      return <Brain {...iconProperties} />;
  }
}
