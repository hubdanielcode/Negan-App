"use client";

import { Archive, PanelLeftClose } from "lucide-react";
import { NavigationIcon } from "@/components/ui/navigation-icon";
import { SIDEBAR_NAV_ITEMS, SOON_ITEMS, type DiffDecision, type SoonItem, type ViewId } from "@/types/ui";

/* - Tipos - */

interface SidebarProps {
  activeView: ViewId;
  soonTarget: SoonItem;
  isWelcomeChat: boolean;
  diffDecision: DiffDecision;
  onSelectView: (view: ViewId) => void;
  onSelectSoon: (item: SoonItem) => void;
  onNewChat: () => void;
  onSelectRecentChat: (welcome: boolean) => void;
  onOpenProjectModal: () => void;
  onLogout: () => void;
}

/* - Barra Lateral de Navegação - */

export function Sidebar({
  activeView,
  soonTarget,
  isWelcomeChat,
  diffDecision,
  onSelectView,
  onSelectSoon,
  onNewChat,
  onSelectRecentChat,
  onOpenProjectModal,
  onLogout,
}: SidebarProps) {
  return (
    <aside
      className="sidebar"
      aria-label="Navegação principal"
    >
      <div className="sidebar-header">
        <div className="brand-row">
          <img
            src="/logo/negan-logo.webp"
            alt="Negan"
            className="brand-logo-small"
          />
          <span className="brand-name">Negan</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            className="button button-ghost button-small"
            type="button"
            onClick={onOpenProjectModal}
          >
            Projeto
          </button>

          <button
            className="button button-ghost button-small"
            type="button"
            title="Recolher barra lateral"
            aria-label="Recolher barra lateral"
          >
            <PanelLeftClose size={15} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="new-chat-wrapper">
        <button
          className="button button-primary button-new-chat"
          type="button"
          onClick={onNewChat}
        >
          + Novo Chat
        </button>
      </div>

      <nav className="sidebar-nav">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const isSoon = item.viewId === "soon";
          const isActive = isSoon
            ? activeView === "soon" && soonTarget.id === item.id
            : activeView === item.viewId;

          return (
            <button
              key={item.id}
              className={`navigation-item ${isActive ? "active" : ""} ${isSoon ? "future" : ""}`}
              type="button"
              onClick={() => {
                if (isSoon) {
                  const found = SOON_ITEMS.find((soonItem) => soonItem.id === item.id) ?? {
                    id: item.icon,
                    label: item.label,
                    phase: item.soonPhase ?? "Fase 2",
                  };
                  onSelectSoon(found);
                } else {
                  onSelectView(item.viewId as Exclude<ViewId, "soon">);
                }
              }}
            >
              <span className="navigation-item-left">
                <NavigationIcon name={item.icon} />
                <span>{item.label}</span>
              </span>

              {item.id === "chat" && diffDecision === "pending" && <span className="badge badge-amber">1</span>}
              {item.badge && <span className="badge badge-amber">{item.badge}</span>}
            </button>
          );
        })}

        <div className="navigation-section-label">Conversas Recentes</div>

        <button
          className={`recent-chat-item ${!isWelcomeChat && activeView === "chat" ? "active" : ""}`}
          type="button"
          onClick={() => onSelectRecentChat(false)}
        >
          <span className="truncate">Refatorar validação de auth</span>
        </button>

        <button
          className={`recent-chat-item ${isWelcomeChat && activeView === "chat" ? "active" : ""}`}
          type="button"
          onClick={() => onSelectRecentChat(true)}
        >
          <span className="truncate">Nova conversa</span>
          <Archive size={13} strokeWidth={1.75} className="shrink-0 text-[#e58a08]" />
        </button>

        <button
          className="recent-chat-item"
          type="button"
          onClick={() => onSelectRecentChat(true)}
        >
          <span className="truncate">Simples saudação inicial</span>
        </button>

        <div className="navigation-section-label">Telegram</div>

        <button
          className="recent-chat-item"
          type="button"
          onClick={() => onSelectRecentChat(true)}
        >
          <span className="flex items-center gap-2 truncate">
            <span className="rounded bg-sky-500/15 px-1 py-0.5 text-[10px] font-bold text-sky-400">TG</span>
            <span className="truncate">[Telegram] Conversa</span>
          </span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="flex items-center gap-2">
          <span className="badge badge-amber">v4.0</span>
          <span>Negan Studio</span>
        </div>

        <button
          className="button button-ghost button-small"
          type="button"
          onClick={onLogout}
        >
          Sair
        </button>
      </div>
    </aside>
  );
}
