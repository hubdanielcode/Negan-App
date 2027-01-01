"use client";

/* - Relatório de Custos (Codeburn) - */

export function CodeburnView() {
  const rows = [
    { name: "1. Refatorar Guard e Redator", width: "82%", color: "var(--accent)", cost: "$0.610" },
    { name: "2. Testes unitários Auth", width: "48%", color: "var(--green)", cost: "$0.355" },
    { name: "3. Validação Zod no login", width: "24%", color: "var(--blue)", cost: "$0.042" },
    { name: "4. Ajuste de Dockerfile", width: "14%", color: "var(--purple)", cost: "$0.029" },
  ];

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

          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-title">Custo Total (30d)</span>
              <span className="kpi-num">$1.842</span>
              <span className="kpi-subtitle">18 execuções medidas</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-title">Total Tokens</span>
              <span className="kpi-num">612.4k</span>
              <span className="kpi-subtitle">In: 540k / Out: 72.4k</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-title">Taxa de Aprovação</span>
              <span
                className="kpi-num"
                style={{ color: "var(--green)" }}
              >
                83%
              </span>
              <span className="kpi-subtitle">15 aprovadas / 3 rejeitadas</span>
            </div>

            <div className="kpi-card">
              <span className="kpi-title">Sem Medição</span>
              <span className="kpi-num">2</span>
              <span className="kpi-subtitle">Controladas por tempo/iteração</span>
            </div>
          </div>

          <div className="panel-card">
            <h3>Custo por execução recente</h3>

            <p className="panel-card-subtitle">Distribuição de gasto em dólares por tarefa solicitada.</p>

            {rows.map((row) => (
              <div
                key={row.name}
                className="bar-row"
              >
                <span>{row.name}</span>

                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: row.width, background: row.color }}
                  />
                </div>

                <span
                  className="mono"
                  style={{ textAlign: "right" }}
                >
                  {row.cost}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
