"use client";

import { useEffect, useState } from "react";
import type { CodeburnSummaryDto } from "@/modules/execution/infrastructure/prisma-operations-repository";
import { getCodeburnAction } from "@/modules/execution/presentation/operations-actions";

const BAR_COLORS = ["var(--accent)", "var(--green)", "var(--blue)", "var(--purple)"];

/* - Relatório de Custos (Codeburn) - */

export function CodeburnView() {
  const [summary, setSummary] = useState<CodeburnSummaryDto | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await getCodeburnAction();
      if (!active) return;
      if (!result.ok) {
        setErrorMessage(`[${result.error.code}] ${result.error.cause}`);
        return;
      }
      setSummary(result.value);
    })();
    return () => {
      active = false;
    };
  }, []);

  const totalDecisions = (summary?.approvedCount ?? 0) + (summary?.rejectedCount ?? 0);
  const approvalRate = totalDecisions > 0 ? Math.round(((summary?.approvedCount ?? 0) / totalDecisions) * 100) : 0;
  const maxBarCost = Math.max(...(summary?.recentBars.map((b) => b.costUsd) ?? [0]), 0.0001);

  return (
    <section className="view-container">
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-header">
            <div>
              <h1>Codeburn — Relatório de Custos</h1>
              <p>Consumo de tokens, duração e custo por execução do agente.</p>
            </div>

            <span className="badge badge-muted">Provedor: Antigravity (agy)</span>
          </div>

          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-title">Custo Total</span>
              <span className="kpi-num">${(summary?.totalCostUsd ?? 0).toFixed(4)}</span>
              <span className="kpi-subtitle">{summary?.measuredCount ?? 0} execuções medidas</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-title">Total Tokens</span>
              <span className="kpi-num">{(summary?.totalTokens ?? 0).toLocaleString("pt-BR")}</span>
              <span className="kpi-subtitle">
                In: {(summary?.tokensIn ?? 0).toLocaleString("pt-BR")} / Out: {(summary?.tokensOut ?? 0).toLocaleString("pt-BR")}
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-title">Taxa de Aprovação</span>
              <span
                className="kpi-num"
                style={{ color: "var(--green)" }}
              >
                {approvalRate}%
              </span>
              <span className="kpi-subtitle">
                {summary?.approvedCount ?? 0} aprovadas / {summary?.rejectedCount ?? 0} rejeitadas
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-title">Sem Medição</span>
              <span className="kpi-num">{summary?.unmeasuredCount ?? 0}</span>
              <span className="kpi-subtitle">Controladas por tempo/iteração</span>
            </div>
          </div>

          <div className="panel-card">
            <h3>Custo por execução recente</h3>

            <p className="panel-card-subtitle">Distribuição de gasto em dólares por tarefa solicitada.</p>

            {!summary || summary.recentBars.length === 0 ? (
              <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: 0 }}>
                Nenhuma execução com medição de custo registrada ainda.
              </p>
            ) : (
              summary.recentBars.map((row, index) => {
                const widthPercent = Math.max(8, Math.round((row.costUsd / maxBarCost) * 100));
                return (
                  <div
                    key={row.id}
                    className="bar-row"
                  >
                    <span>
                      {index + 1}. {row.name}
                    </span>

                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${widthPercent}%`, background: BAR_COLORS[index % BAR_COLORS.length] }}
                      />
                    </div>

                    <span
                      className="mono"
                      style={{ textAlign: "right" }}
                    >
                      ${row.costUsd.toFixed(4)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
