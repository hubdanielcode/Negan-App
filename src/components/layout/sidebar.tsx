"use client";

import { NavigationIcon } from "@/components/ui/navigation-icon";
import { MVP_ITEMS, SOON_ITEMS, type DiffDecision, type SoonItem, type ViewId } from "@/types/ui";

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
  const fase2Items = SOON_ITEMS.filter((item) => item.phase === "Fase 2");

  const fase3Items = SOON_ITEMS.filter((item) => item.phase === "Fase 3");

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

        <button
          className="button button-ghost button-small"
          type="button"
          onClick={onOpenProjectModal}
        >
          Projeto
        </button>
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
        <div className="navigation-section-label">Principal (MVP)</div>

        {MVP_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`navigation-item ${activeView === item.id ? "active" : ""}`}
            type="button"
            onClick={() => onSelectView(item.id)}
          >
            <span className="navigation-item-left">
              <NavigationIcon name={item.icon} />
              <span>{item.label}</span>
            </span>

            {item.id === "chat" && diffDecision === "pending" && <span className="badge badge-amber">1</span>}
          </button>
        ))}

        <div className="navigation-section-label">Fase 2 (Em breve)</div>

        {fase2Items.map((item) => (
          <button
            key={item.id}
            className={`navigation-item future ${activeView === "soon" && soonTarget.id === item.id ? "active" : ""}`}
            type="button"
            onClick={() => onSelectSoon(item)}
          >
            <span className="navigation-item-left">
              <NavigationIcon name={item.id} />
              <span>{item.label}</span>
            </span>

            {item.id === "subagents" && <span className="badge badge-muted">Em breve</span>}
          </button>
        ))}

        <div className="navigation-section-label">Fase 3 (Em breve)</div>

        {fase3Items.map((item) => (
          <button
            key={item.id}
            className={`navigation-item future ${activeView === "soon" && soonTarget.id === item.id ? "active" : ""}`}
            type="button"
            onClick={() => onSelectSoon(item)}
          >
            <span className="navigation-item-left">
              <NavigationIcon name={item.id} />
              <span>{item.label}</span>
            </span>
          </button>
        ))}

        <div className="navigation-section-label">Conversas Recentes</div>

        <button
          className={`recent-chat-item ${!isWelcomeChat ? "active" : ""}`}
          type="button"
          onClick={() => onSelectRecentChat(false)}
        >
          <span>Refatorar validação de auth</span>
        </button>

        <button
          className={`recent-chat-item ${isWelcomeChat ? "active" : ""}`}
          type="button"
          onClick={() => onSelectRecentChat(true)}
        >
          <span>Nova conversa</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <span>v0.1 · PoC</span>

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
