"use client";

/* - Histórico de Execuções (Logs) - */

export function LogsView() {
  return (
    <section className="view-container">
      <div className="page-scroll">
        <div className="page-inner">
          <div className="page-header">
            <div>
              <h1>Logs de Execução</h1>
              <p>Histórico sincronizado entre computadores. Arquivos registram apenas caminho, hash e resumo.</p>
            </div>

            <span className="badge badge-green">Supabase conectado</span>
          </div>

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
                <tr>
                  <td>Validação de login com Zod</td>
                  <td className="mono">negan-app</td>
                  <td>
                    <span className="badge badge-amber">Aguardando aprovação</span>
                  </td>
                  <td className="mono">14.2k · $0.042</td>
                  <td>Hoje, 00:43</td>
                </tr>

                <tr>
                  <td>Revisão do Redator de segredos</td>
                  <td className="mono">negan-app</td>
                  <td>
                    <span className="badge badge-green">Aprovado</span>
                  </td>
                  <td className="mono">9.8k · $0.029</td>
                  <td>Ontem, 21:15</td>
                </tr>

                <tr>
                  <td>Migração de schema inicial</td>
                  <td className="mono">negan-app</td>
                  <td>
                    <span className="badge badge-red">Erro (AGENT_TIMEOUT)</span>
                  </td>
                  <td className="mono">Não medido</td>
                  <td>Ontem, 18:02</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
