"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginScreen } from "@/components/auth/login-screen";
import { logoutAction } from "@/modules/auth/presentation/actions/logout-action";
import { approveExecutionAction } from "@/modules/execution/presentation/actions/approve-execution-action";
import { rejectExecutionAction } from "@/modules/execution/presentation/actions/reject-execution-action";
import { startExecutionAction } from "@/modules/execution/presentation/actions/start-execution-action";
import type { ExecutionRunDTO, ProjectSummaryDTO } from "@/types/execution";
import type { AppErrorPayload } from "@/shared/errors";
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
  const [agentReplies, setAgentReplies] = useState<string[]>([]);
  const [liveRun, setLiveRun] = useState<ExecutionRunDTO | null>(null);
  const [chatError, setChatError] = useState<AppErrorPayload | null>(null);
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  /* - Estado de Editor, Cofre e Modais - */

  const [editorState, setEditorState] = useState<EditorState>("ready");
  const [vaultConnected, setVaultConnected] = useState(true);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectSummaryDTO | null>(null);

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

  const handleSendTask = async () => {
    const trimmed = composerText.trim();

    if (!trimmed || executionState === "running") {
      return;
    }

    setIsWelcomeChat(false);
    setChatError(null);
    setExtraMessages((previousMessages) => [...previousMessages, trimmed]);
    setComposerText("");

    if (!selectedProject) {
      setChatError({
        code: "NO_PROJECT_SELECTED",
        cause: "Nenhum projeto selecionado.",
        action: "Clique em Projeto na barra lateral para selecionar ou cadastrar uma pasta.",
      });
      setExecutionState("idle");
      return;
    }

    setExecutionState("running");
    setDiffDecision("pending");
    setLiveRun(null);

    const result = await startExecutionAction({
      projectId: selectedProject.id,
      prompt: trimmed,
    });

    if (!result.ok) {
      setChatError(result.error);
      setExecutionState("idle");
      return;
    }

    setLiveRun(result.value);
    setAgentReplies((prev) => [
      ...prev,
      result.value.messages.join("\n\n") || `Execução finalizada (${result.value.stopReason}).`,
    ]);
    setExecutionState(result.value.status === "AWAITING_APPROVAL" ? "awaiting" : "idle");
  };

  const executeApprove = async (highRiskConfirmed: boolean) => {
    if (!liveRun) {
      setDiffDecision("approved");
      setExecutionState("idle");
      return;
    }

    setIsSubmittingDecision(true);
    setChatError(null);
    const result = await approveExecutionAction({
      executionId: liveRun.executionId,
      highRiskConfirmed,
    });
    setIsSubmittingDecision(false);

    if (!result.ok) {
      setChatError(result.error);
      return;
    }

    if (!result.value.applied) {
      setChatError({
        code: "GUARD_DENIED",
        cause: `O Guard bloqueou a aplicação (${result.value.reason ?? "CONFLICT"}).`,
        action: "Revise os arquivos modificados no projeto real e execute novamente.",
      });
      return;
    }

    setDiffDecision("approved");
    setExecutionState("idle");
  };

  const handleReject = async () => {
    const comment = rejectComment.trim();
    setSubmittedRejectComment(comment);

    if (liveRun) {
      setIsSubmittingDecision(true);
      await rejectExecutionAction({ executionId: liveRun.executionId, comment });
      setIsSubmittingDecision(false);
    }

    setDiffDecision("rejected");
    setExecutionState("idle");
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
          setExtraMessages([]);
          setAgentReplies([]);
          setLiveRun(null);
          setChatError(null);
          setDiffDecision("pending");
        }}
        onSelectRecentChat={(welcome) => {
          setActiveView("chat");
          setIsWelcomeChat(welcome);
          setExtraMessages([]);
          setAgentReplies([]);
          setLiveRun(null);
          setChatError(null);
          setDiffDecision("pending");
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
            liveDiffFiles={liveRun?.diffFiles ?? null}
            agentReplies={agentReplies}
            chatError={chatError}
            isSubmittingDecision={isSubmittingDecision}
            rejectComment={rejectComment}
            submittedRejectComment={submittedRejectComment}
            composerText={composerText}
            extraMessages={extraMessages}
            onComposerChange={setComposerText}
            onSendTask={handleSendTask}
            onInterrupt={() => setExecutionState("idle")}
            onRejectCommentChange={setRejectComment}
            onRejectDiff={handleReject}
            onRequestApproveDiff={() => {
              if (!liveRun || liveRun.highRiskPaths.length > 0) {
                setShowHighRiskModal(true);
              } else {
                void executeApprove(false);
              }
            }}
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
          totalTokens={liveRun?.totalTokens ?? null}
          costUsd={liveRun?.costUsd ?? null}
          onClose={() => setShowActivity(false)}
        />
      )}

      {showHighRiskModal && (
        <HighRiskModal
          highRiskPaths={liveRun?.highRiskPaths}
          onCancel={() => setShowHighRiskModal(false)}
          onConfirm={() => {
            setShowHighRiskModal(false);
            void executeApprove(true);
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
