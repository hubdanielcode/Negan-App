"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginScreen } from "@/components/auth/login-screen";
import { logoutAction } from "@/modules/auth/presentation/auth-actions";
import type { ProjectSummaryDto } from "@/modules/execution/presentation/project-schemas";
import { BrainView } from "@/components/brain/brain-view";
import { ChatView } from "@/components/chat/chat-view";
import { HighRiskModal } from "@/components/chat/high-risk-modal";
import { CodeView } from "@/components/code/code-view";
import { CodeburnView } from "@/components/codeburn/codeburn-view";
import { KnowledgeView } from "@/components/knowledge/knowledge-view";
import { ActivityPanel } from "@/components/layout/activity-panel";
import { ProjectModal } from "@/components/layout/project-modal";
import { Sidebar } from "@/components/layout/sidebar";
import { LogsView } from "@/components/logs/logs-view";
import { McpServersView } from "@/components/mcp/mcp-servers-view";
import { PipelineView } from "@/components/pipeline/pipeline-view";
import { SettingsView } from "@/components/settings/settings-view";
import { SkillsView } from "@/components/skills/skills-view";
import { SubAgentsView } from "@/components/subagents/subagents-view";
import { SoonView } from "@/components/ui/soon-view";
import { VaultView } from "@/components/vault/vault-view";
import { SOON_ITEMS, VIEW_TITLES, type DiffDecision, type EditorState, type ExecutionState, type SoonItem, type ViewId } from "@/types/ui";

/* - Tipos - */

interface NeganShellProps {
  initialAuthenticated?: boolean;
  googleOAuthEnabled?: boolean;
}

/* - Casca Principal da Aplicação - */

export function NeganShell({
  initialAuthenticated = false,
  googleOAuthEnabled = false,
}: NeganShellProps) {
  const router = useRouter();

  /* - Estado de Navegação e Sessão - */

  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated);
  const [activeView, setActiveView] = useState<ViewId>("chat");
  const [soonTarget, setSoonTarget] = useState<SoonItem>(SOON_ITEMS[0]);
  const [showActivity, setShowActivity] = useState(true);

  /* - Estado do Chat e Aprovação - */

  const [isWelcomeChat, setIsWelcomeChat] = useState(true);
  const [executionState, setExecutionState] = useState<ExecutionState>("idle");
  const [diffDecision, setDiffDecision] = useState<DiffDecision>("pending");
  const [rejectComment, setRejectComment] = useState("");
  const [submittedRejectComment, setSubmittedRejectComment] = useState("");
  const [showHighRiskModal, setShowHighRiskModal] = useState(false);

  const [composerText, setComposerText] = useState("");
  const [extraMessages, setExtraMessages] = useState<string[]>([]);

  /* - Estado de Editor, Cofre e Modais - */

  const [editorState, setEditorState] = useState<EditorState>("ready");
  const [vaultConnected, setVaultConnected] = useState(true);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectSummaryDto | null>(null);

  // Atalho Esc para interromper execução em andamento (RF11).

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && executionState === "running") {
        setExecutionState("idle");
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [executionState]);

  if (!isAuthenticated) {
    return (
      <LoginScreen
        googleOAuthEnabled={googleOAuthEnabled}
        onSuccess={() => {
          setIsAuthenticated(true);
          router.refresh();
        }}
      />
    );
  }

  const baseTitle = activeView === "soon" ? soonTarget.label : VIEW_TITLES[activeView];
  const topbarTitle =
    activeView === "chat" && selectedProject ? `${baseTitle} · ${selectedProject.name}` : baseTitle;

  const handleSendTask = () => {
    const trimmed = composerText.trim();

    if (!trimmed) {
      return;
    }

    setIsWelcomeChat(false);
    setExtraMessages((previousMessages) => [...previousMessages, trimmed]);
    setComposerText("");
    setExecutionState("running");
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        soonTarget={soonTarget}
        isWelcomeChat={isWelcomeChat}
        diffDecision={diffDecision}
        onSelectView={setActiveView}
        onSelectSoon={(item) => {
          setSoonTarget(item);
          setActiveView("soon");
        }}
        onNewChat={() => {
          setActiveView("chat");
          setIsWelcomeChat(true);
          setExecutionState("idle");
        }}
        onSelectRecentChat={(welcome) => {
          setActiveView("chat");
          setIsWelcomeChat(welcome);
        }}
        onOpenProjectModal={() => setShowProjectModal(true)}
        onLogout={async () => {
          await logoutAction();
          setIsAuthenticated(false);
          router.refresh();
        }}
      />

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{topbarTitle}</span>
          </div>

          <div className="topbar-right">
            <button
              className="button button-small"
              type="button"
              onClick={() => setShowActivity((visible) => !visible)}
            >
              Atividade
            </button>
          </div>
        </header>

        {activeView === "chat" && (
          <ChatView
            isWelcomeChat={isWelcomeChat}
            executionState={executionState}
            diffDecision={diffDecision}
            rejectComment={rejectComment}
            submittedRejectComment={submittedRejectComment}
            composerText={composerText}
            extraMessages={extraMessages}
            onComposerChange={setComposerText}
            onSendTask={handleSendTask}
            onInterrupt={() => setExecutionState("idle")}
            onRejectCommentChange={setRejectComment}
            onRejectDiff={() => {
              setSubmittedRejectComment(rejectComment.trim());
              setDiffDecision("rejected");
              setExecutionState("idle");
            }}
            onRequestApproveDiff={() => setShowHighRiskModal(true)}
            onOpenProjectModal={() => setShowProjectModal(true)}
            onNavigateSoon={(item) => {
              setSoonTarget(item);
              setActiveView("soon");
            }}
            onSelectView={setActiveView}
          />
        )}

        {activeView === "subagents" && <SubAgentsView />}

        {activeView === "skills" && <SkillsView />}

        {activeView === "mcp" && <McpServersView />}

        {activeView === "conhecimento" && <KnowledgeView />}

        {activeView === "pipeline" && <PipelineView />}

        {activeView === "cerebro" && <BrainView />}

        {activeView === "codigo" && (
          <CodeView
            editorState={editorState}
            onChangeState={setEditorState}
          />
        )}

        {activeView === "logs" && <LogsView />}

        {activeView === "codeburn" && <CodeburnView />}

        {activeView === "vault" && (
          <VaultView
            connected={vaultConnected}
            onToggle={setVaultConnected}
          />
        )}

        {activeView === "settings" && <SettingsView />}

        {activeView === "soon" && (
          <SoonView
            target={soonTarget}
            onBack={() => setActiveView("chat")}
          />
        )}
      </main>

      {showActivity && (
        <ActivityPanel
          executionState={executionState}
          onClose={() => setShowActivity(false)}
        />
      )}

      {showHighRiskModal && (
        <HighRiskModal
          onCancel={() => setShowHighRiskModal(false)}
          onConfirm={() => {
            setShowHighRiskModal(false);
            setDiffDecision("approved");
            setExecutionState("idle");
          }}
        />
      )}

      {showProjectModal && (
        <ProjectModal
          onSelectProject={setSelectedProject}
          onClose={() => setShowProjectModal(false)}
        />
      )}
    </div>
  );
}
