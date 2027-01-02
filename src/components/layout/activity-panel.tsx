"use client";

import { Activity, X } from "lucide-react";
import type { ExecutionState } from "@/types/ui";

/* - Painel Lateral de Atividade - */

export function ActivityPanel({ executionState, onClose }: { executionState: ExecutionState; onClose: () => void }) {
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
        <div className="rounded-lg border border-[#242424] bg-[#141414] p-3 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#e5e5e5]">Semanal</span>
              <span className="text-[#737373]">72%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#242424]">
              <div className="h-full w-[72%] rounded-full bg-[#e58a08]" />
            </div>
            <div className="text-[10px] text-[#737373]">renova 22/09, 11:59</div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#e5e5e5]">Fable semanal</span>
              <span className="text-[#737373]">44%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#242424]">
              <div className="h-full w-[44%] rounded-full bg-[#e58a08]" />
            </div>
            <div className="text-[10px] text-[#737373]">renova 22/09, 11:59</div>
          </div>

          <div className="border-t border-[#242424] pt-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold tracking-wide text-[#e5e5e5]">
                CODEX <span className="font-normal text-[#737373]">prolite</span>
              </span>
              <span className="text-[#737373]">61%</span>
            </div>
            <div className="text-[10.5px] text-[#a3a3a3]">Semanal</div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#242424]">
              <div className="h-full w-[61%] rounded-full bg-[#e58a08]" />
            </div>
            <div className="text-[10px] text-[#737373]">renova 21/09, 12:19</div>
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

              <span className="metric-value">$0.042</span>

              <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>14.200 tokens (in: 11.8k / out: 2.4k)</span>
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
