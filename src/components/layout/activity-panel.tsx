"use client";

import { X } from "lucide-react";
import type { ExecutionState } from "@/types/ui";

/* - Painel Lateral de Atividade - */

export function ActivityPanel({ execState, onClose }: { execState: ExecutionState; onClose: () => void }) {
  return (
    <aside
      className="activity-panel"
      aria-label="Atividade da execução"
    >
      <div className="activity-header">
        <span>Atividade</span>

        <button
          className="btn btn-ghost btn-sm"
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
        <div className="activity-metric-card">
          <span className="metric-label">Estado atual</span>

          <div>
            <span className={`badge ${execState === "awaiting" ? "badge-amber" : execState === "running" ? "badge-blue" : "badge-muted"}`}>
              {execState === "awaiting" ? "Aguardando aprovação" : execState === "running" ? "Executando" : "Ocioso"}
            </span>
          </div>
        </div>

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
      </div>
    </aside>
  );
}
