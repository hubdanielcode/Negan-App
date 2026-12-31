// Negan — Protótipo interativo da interface (PoC)
(function () {
  const views = ["chat", "codigo", "logs", "codeburn", "vault", "settings", "soon"];
  const viewTitles = {
    chat: "Chat",
    codigo: "Código (VS Code embutido)",
    logs: "Logs",
    codeburn: "Codeburn",
    vault: "Vault",
    settings: "Settings",
    soon: "Em breve",
  };

  const loginScreen = document.getElementById("login-screen");
  const appShell = document.getElementById("app-shell");
  const loginError = document.getElementById("login-error");
  const activityPanel = document.getElementById("activity-panel");
  const topbarTitle = document.getElementById("topbar-title");
  const activityStateBadge = document.getElementById("activity-state-badge");

  const chatWelcome = document.getElementById("chat-welcome");
  const chatThread = document.getElementById("chat-thread");
  const chatErrorBanner = document.getElementById("chat-error-banner");
  const diffCard = document.getElementById("diff-approval-card");
  const diffActionsArea = document.getElementById("diff-actions-area");

  const composerInput = document.getElementById("composer-input");
  const btnSendTask = document.getElementById("btn-send-task");
  const btnInterrupt = document.getElementById("btn-interrupt");

  function showView(viewId, soonTitle, soonPhase) {
    views.forEach((id) => {
      const el = document.getElementById(`view-${id}`);
      if (el) el.classList.toggle("hidden", id !== viewId);
    });

    document.querySelectorAll(".nav-item").forEach((btn) => {
      const matches =
        btn.dataset.view === viewId &&
        (viewId !== "soon" || btn.dataset.soonTitle === soonTitle);
      btn.classList.toggle("active", matches);
    });

    if (viewId === "soon" && soonTitle) {
      document.getElementById("soon-title").textContent = soonTitle;
      document.getElementById("soon-phase-badge").textContent = soonPhase || "Em breve";
      topbarTitle.textContent = soonTitle;
    } else {
      topbarTitle.textContent = viewTitles[viewId] || "Negan";
    }
  }

  // Navegação lateral
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      showView(btn.dataset.view, btn.dataset.soonTitle, btn.dataset.soonPhase);
    });
  });

  document.getElementById("btn-back-to-chat").addEventListener("click", () => showView("chat"));

  // Novo Chat / Conversas recentes
  document.getElementById("btn-new-chat").addEventListener("click", () => {
    showView("chat");
    chatThread.classList.add("hidden");
    chatWelcome.classList.remove("hidden");
    setExecutionState("idle");
  });

  document.querySelectorAll(".recent-chat-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".recent-chat-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showView("chat");
      const isWelcome = btn.dataset.chat === "welcome";
      chatWelcome.classList.toggle("hidden", !isWelcome);
      chatThread.classList.toggle("hidden", isWelcome);
      setExecutionState(isWelcome ? "idle" : "awaiting");
    });
  });

  // Pills de prompt rápido
  document.querySelectorAll(".prompt-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      composerInput.value = pill.dataset.prompt || "";
      composerInput.focus();
    });
  });

  // Toggle painel Atividade
  document.getElementById("btn-toggle-activity").addEventListener("click", () => {
    activityPanel.classList.toggle("hidden");
  });
  document.getElementById("btn-close-activity").addEventListener("click", () => {
    activityPanel.classList.add("hidden");
  });

  // Login / Logout (RF21, RF22)
  document.getElementById("btn-logout").addEventListener("click", () => {
    appShell.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    loginError.classList.add("hidden");
  });

  document.getElementById("btn-google-login").addEventListener("click", () => {
    loginScreen.classList.add("hidden");
    appShell.classList.remove("hidden");
  });

  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const pass = document.getElementById("login-password").value;
    if (pass.length < 12) {
      loginError.classList.remove("hidden");
      return;
    }
    loginError.classList.add("hidden");
    loginScreen.classList.add("hidden");
    appShell.classList.remove("hidden");
  });

  document.getElementById("btn-simulate-auth-fail").addEventListener("click", () => {
    loginError.classList.remove("hidden");
  });

  // Estado da execução
  function setExecutionState(state) {
    const map = {
      idle: { text: "Ocioso", cls: "badge-muted" },
      preparing: { text: "Preparando contêiner", cls: "badge-blue" },
      running: { text: "Executando", cls: "badge-blue" },
      awaiting: { text: "Aguardando aprovação", cls: "badge-amber" },
      unmeasured: { text: "Sem informação de consumo", cls: "badge-muted" },
      limit: { text: "Interrompido por limite", cls: "badge-red" },
      error: { text: "Erro", cls: "badge-red" },
    };

    const info = map[state] || map.idle;
    if (activityStateBadge) {
      activityStateBadge.className = `badge ${info.cls}`;
      activityStateBadge.textContent = info.text;
    }

    const isRunning = state === "running" || state === "preparing";
    btnInterrupt.classList.toggle("hidden", !isRunning);
    btnSendTask.classList.toggle("hidden", isRunning);
    chatErrorBanner.classList.toggle("hidden", state !== "error");

    const costEl = document.getElementById("activity-cost");
    const tokensEl = document.getElementById("activity-tokens");
    if (state === "unmeasured") {
      costEl.textContent = "Não medido";
      tokensEl.textContent = "Provedor não informou consumo";
    } else {
      costEl.textContent = "$0.042";
      tokensEl.textContent = "14.200 tokens (in: 11.8k / out: 2.4k)";
    }
  }

  // Enviar tarefa & Interromper (Esc)
  function sendTask() {
    const text = composerInput.value.trim();
    if (!text) return;
    chatWelcome.classList.add("hidden");
    chatThread.classList.remove("hidden");

    const msg = document.createElement("div");
    msg.className = "msg user";
    msg.style.marginBottom = "16px";
    msg.innerHTML = `<div class="msg-header"><span class="msg-author">Você</span><span>agora</span></div><div class="msg-body"></div>`;
    msg.querySelector(".msg-body").textContent = text;
    chatThread.appendChild(msg);
    composerInput.value = "";
    setExecutionState("running");
  }

  btnSendTask.addEventListener("click", sendTask);
  btnInterrupt.addEventListener("click", () => setExecutionState("idle"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !btnInterrupt.classList.contains("hidden")) {
      setExecutionState("idle");
    }
  });

  // Aprovação de diff com segunda confirmação para alto risco (RF27)
  const modalHighRisk = document.getElementById("modal-high-risk");
  document.getElementById("btn-approve-diff").addEventListener("click", () => {
    modalHighRisk.classList.remove("hidden");
  });
  document.getElementById("btn-cancel-high-risk").addEventListener("click", () => {
    modalHighRisk.classList.add("hidden");
  });
  document.getElementById("btn-confirm-high-risk").addEventListener("click", () => {
    modalHighRisk.classList.add("hidden");
    diffActionsArea.innerHTML = `<div class="alert alert-success"><span>✓ Alterações aprovadas e aplicadas no projeto real via Guard.</span></div>`;
    document.getElementById("badge-pending-approval").classList.add("hidden");
    setExecutionState("idle");
  });

  document.getElementById("btn-reject-diff").addEventListener("click", () => {
    const comment = document.getElementById("reject-comment").value.trim();
    const msg = comment
      ? `✕ Diff rejeitado. Comentário salvo para a próxima execução: "${comment}"`
      : "✕ Diff rejeitado. Nenhuma alteração foi aplicada ao projeto real.";
    diffActionsArea.innerHTML = `<div class="alert alert-error"><span></span></div>`;
    diffActionsArea.querySelector("span").textContent = msg;
    document.getElementById("badge-pending-approval").classList.add("hidden");
    setExecutionState("idle");
  });

  // Estados do editor embutido (Código)
  document.querySelectorAll("[data-editor-state]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.editorState;
      ["ready", "loading", "unavailable"].forEach((s) => {
        document.getElementById(`vscode-${s}`).classList.toggle("hidden", s !== target);
      });
    });
  });

  // Modal de projeto
  const modalProject = document.getElementById("modal-project");
  document.getElementById("btn-open-project").addEventListener("click", () => modalProject.classList.remove("hidden"));
  document.getElementById("btn-close-project-modal").addEventListener("click", () => {
    modalProject.classList.add("hidden");
  });
  document.querySelectorAll(".project-choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      modalProject.classList.add("hidden");
    });
  });

  // Vault ações
  const vaultBadge = document.getElementById("vault-status-badge");
  document.getElementById("btn-vault-remove").addEventListener("click", () => {
    vaultBadge.className = "badge badge-red";
    vaultBadge.textContent = "Desconectado";
  });
  document.getElementById("btn-vault-replace").addEventListener("click", () => {
    vaultBadge.className = "badge badge-green";
    vaultBadge.textContent = "Conectado";
  });
})();
