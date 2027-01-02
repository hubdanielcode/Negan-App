"use client";

import { useEffect, useState } from "react";
import type { ExecutionLogDto } from "@/modules/execution/infrastructure/prisma-operations-repository";
import { listLogsAction } from "@/modules/execution/presentation/operations-actions";

function getStatusBadge(status: string, stopReason: string | null) {
  switch (status) {
    case "COMPLETED":
      return <span className="badge badge-green">Aprovado</span>;
    case "AWAITING_APPROVAL":
      return <span className="badge badge-amber">Aguardando aprovação</span>;
    case "REJECTED":
      return <span className="badge badge-red">Rejeitado</span>;
    case "CANCELLED":
      return <span className="badge badge-muted">Cancelado</span>;
    case "FAILED":
      return <span className="badge badge-red">Erro ({stopReason ?? "FAILED"})</span>;
    default:
      return <span className="badge badge-blue">{status}</span>;
  }
}

/* - Histórico de Execuções (Logs) - */

export function LogsView() {
  const [logs, setLogs] = useState<ExecutionLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadLogs() {
    setLoading(true);
    setErrorMessage(null);
    const result = await listLogsAction();
    setLoading(false);

    if (!result.ok) {
      setErrorMessage(`[${result.error.code}] ${result.error.cause}`);
      return;
    }

    setLogs(result.value);
  }

  useEffect(() => {
    void loadLogs();
  }, []);

  return (
    <section className="view-container">
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-header">
            <div>
              <h1>Logs de Execução</h1>
              <p>Histórico sincronizado entre computadores. Arquivos registram apenas caminho, hash e resumo.</p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="badge badge-green">Supabase conectado</span>
              <button
                type="button"
                className="button button-small"
                onClick={() => void loadLogs()}
              >
                Atualizar
              </button>
            </div>
          </div>

          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Execução</th>
                  <th>Projeto</th>
                  <th>Estado</th>
                  <th>Tokens / Custo</th>
                  <th>Data</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                      Carregando execuções...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                      Nenhuma execução registrada ainda neste usuário.
                    </td>
                  </tr>
                ) : (
                  logs.map((row) => (
                    <tr key={row.id}>
                      <td>{row.task.slice(0, 72)}</td>
                      <td className="mono">{row.projectName}</td>
                      <td>{getStatusBadge(row.status, row.stopReason)}</td>
                      <td className="mono">
                        {row.costMeasured && row.costUsd !== null
                          ? `${(row.totalTokens ?? 0).toLocaleString("pt-BR")} · $${row.costUsd.toFixed(4)}`
                          : "Não medido"}
                      </td>
                      <td>{new Date(row.createdAt).toLocaleString("pt-BR")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
