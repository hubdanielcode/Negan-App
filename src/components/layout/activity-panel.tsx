"use client";

import { Activity, X } from "lucide-react";
import type { ExecutionState } from "@/types/ui";

/* - Painel Lateral de Atividade - */

interface ActivityPanelProps {
  executionState: ExecutionState;
  totalTokens?: number | null;
  costUsd?: number | null;
  onClose: () => void;
}

export function ActivityPanel({
  executionState,
  totalTokens = null,
  costUsd = null,
  onClose,
}: ActivityPanelProps) {
  return (
    <aside
      className="activity-panel"
      aria-label="Atividade da execução"
    >
      <div className="activity-header">
        <span className="flex items-center gap-2">
          <Activity size={14} strokeWidth={1.75} className="text-[#a3a3a3]" />
          <span>Atividade</span>
        </span>

        <button
          className="button button-ghost button-small"
          type="button"
          onClick={onClose}
          aria-label="Fechar painel"
        >
          <X
            size={15}
            strokeWidth={1.75}
          />
        </button>
      </div>

      <div className="activity-body">
        <div className="rounded-lg border border-[#242424] bg-[#141414] p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#e5e5e5]">Provedor ativo (ACP)</span>
            <span className="rounded bg-[#221b12] px-1.5 py-0.5 text-[10px] font-medium text-[#e58a08]">agy</span>
          </div>
          <div className="text-[11px] text-[#a3a3a3]">Antigravity · Contêiner Docker isolado</div>
          <div className="border-t border-[#242424] pt-2 text-[11px] text-[#737373] space-y-1">
            <div className="flex justify-between">
              <span>Guard</span>
              <span className="text-[#4ade80]">Falha fechada</span>
            </div>
            <div className="flex justify-between">
              <span>Redator</span>
              <span className="text-[#4ade80]">Ativo</span>
            </div>
          </div>
        </div>

        <div className="activity-metric-card">
          <span className="metric-label">Estado atual</span>

          <div>
            <span className={`badge ${executionState === "awaiting" ? "badge-amber" : executionState === "running" ? "badge-blue" : "badge-muted"}`}>
              {executionState === "awaiting" ? "Aguardando aprovação" : executionState === "running" ? "Executando" : "Ocioso"}
            </span>
          </div>
        </div>

        {executionState === "idle" ? (
          <div className="flex flex-1 items-center justify-center py-8 text-center text-xs text-[#737373]">
            Nada por aqui ainda nesta conversa.
          </div>
        ) : (
          <>
            <div className="activity-metric-card">
              <span className="metric-label">Consumo da execução</span>

              <span className="metric-value">
                {costUsd !== null ? `$${costUsd.toFixed(4)}` : "$0.0000"}
              </span>

              <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {totalTokens !== null ? `${totalTokens.toLocaleString("pt-BR")} tokens` : "Aguardando telemetria ACP"}
              </span>
            </div>

            <div className="activity-metric-card">
              <span className="metric-label">Limites ativos</span>

              <span style={{ fontSize: 12.5 }}>
                Iterações: <strong className="mono">4 / 15</strong>
              </span>

              <span style={{ fontSize: 12.5 }}>
                Tempo ativo: <strong className="mono">00:53 / 10:00</strong>
              </span>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
