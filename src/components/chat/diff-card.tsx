"use client";

import type { ExecutionDiffFileDto } from "@/modules/execution/presentation/execution-schemas";
import type { DiffDecision } from "@/types/ui";

/* - Tipos - */

interface DiffCardProps {
  diffDecision: DiffDecision;
  diffFiles?: readonly ExecutionDiffFileDto[];
  isSubmitting?: boolean;
  rejectComment: string;
  submittedRejectComment: string;
  onRejectCommentChange: (value: string) => void;
  onRejectDiff: () => void;
  onRequestApproveDiff: () => void;
}

/* - Card de Revisão de Diff e Aprovação - */

export function DiffCard({
  diffDecision,
  diffFiles,
  isSubmitting = false,
  rejectComment,
  submittedRejectComment,
  onRejectCommentChange,
  onRejectDiff,
  onRequestApproveDiff,
}: DiffCardProps) {
  const highRiskCount = diffFiles ? diffFiles.filter((file) => file.isHighRisk).length : 1;
  const fileCountLabel = diffFiles ? `${diffFiles.length} ${diffFiles.length === 1 ? "arquivo" : "arquivos"}` : "3 arquivos";

  return (
    <div
      className="diff-card"
      style={{ marginBottom: 16 }}
    >
      <div className="diff-card-header">
        <div className="diff-card-title">
          <span>Diff da execução</span>
          <span className="badge badge-amber">{fileCountLabel}</span>
        </div>

        <div className="diff-stats">
          {diffFiles ? (
            <span className="text-xs text-[#a3a3a3]">{highRiskCount > 0 ? `${highRiskCount} alto risco` : "Guard pronto"}</span>
          ) : (
            <>
              <span className="statistic-added">+28</span>
              <span className="statistic-deleted">-2</span>
            </>
          )}
        </div>
      </div>

      {!diffFiles && (
        <div className="diff-warnings">
          <div className="alert alert-warning">
            <span>
              <strong>Arquivo aberto com alterações não salvas:</strong> <span className="mono">src/modules/auth/presentation/auth-schema.ts</span> está
              modificado no editor embutido.
            </span>
          </div>

          <div className="alert alert-error">
            <span>
              <strong>Arquivo de alto risco no diff (RF27):</strong> <span className="mono">package.json</span> (scripts) será executado fora do
              contêiner após aprovação. Exige segunda confirmação.
            </span>
          </div>
        </div>
      )}

      {diffFiles && highRiskCount > 0 && (
        <div className="diff-warnings">
          <div className="alert alert-error">
            <span>
              <strong>Arquivo de alto risco no diff (RF27):</strong> exige segunda confirmação explícita antes de aplicar no projeto real.
            </span>
          </div>
        </div>
      )}

      <div className="diff-file-list">
        {diffFiles ? (
          diffFiles.length === 0 ? (
            <div className="p-4 text-xs text-[#737373]">Nenhum arquivo modificado na cópia de trabalho.</div>
          ) : (
            diffFiles.map((file) => (
              <div
                key={file.relativePath}
                className="diff-file"
              >
                <div className="diff-file-head">
                  <div className="diff-file-path">
                    {file.isHighRisk && <span className="badge badge-amber">Alto risco</span>}
                    <span className={`badge ${file.kind === "created" ? "badge-green" : file.kind === "deleted" ? "badge-red" : "badge-blue"}`}>
                      {file.kind === "created" ? "Criado" : file.kind === "deleted" ? "Removido" : "Alterado"}
                    </span>
                    <span>{file.relativePath}</span>
                  </div>
                </div>

                {file.isBinary ? (
                  <pre className="diff-code">
                    <span className="diff-line context">[Arquivo binário]</span>
                  </pre>
                ) : (
                  <pre className="diff-code">
                    {(file.newContent ?? file.oldContent ?? "")
                      .split("\n")
                      .slice(0, 24)
                      .map((line, idx) => (
                        <span
                          key={idx}
                          className={`diff-line ${file.kind === "deleted" ? "del" : "add"}`}
                        >
                          {file.kind === "deleted" ? `- ${line}` : `+ ${line}`}
                        </span>
                      ))}
                  </pre>
                )}
              </div>
            ))
          )
        ) : (
          <>
            <div className="diff-file">
              <div className="diff-file-head">
                <div className="diff-file-path">
                  <span className="badge badge-green">Criado</span>
                  <span>src/modules/auth/presentation/auth-schema.ts</span>
                </div>

                <span className="statistic-added mono">+18</span>
              </div>

              <pre className="diff-code">
                <span className="diff-line add">+ import &#123; z &#125; from &quot;zod&quot;;</span>
                <span className="diff-line add">+</span>
                <span className="diff-line add">+ export const loginSchema = z.object(&#123;</span>
                <span className="diff-line add">+ email: z.string().email(),</span>
                <span className="diff-line add">+ password: z.string().min(12).max(72),</span>
                <span className="diff-line add">+ &#125;);</span>
              </pre>
            </div>

            <div className="diff-file">
              <div className="diff-file-head">
                <div className="diff-file-path">
                  <span className="badge badge-amber">Alto risco</span>
                  <span className="badge badge-blue">Alterado</span>
                  <span>package.json</span>
                </div>

                <span className="mono">
                  <span className="statistic-added">+2</span> <span className="statistic-deleted">-2</span>
                </span>
              </div>

              <pre className="diff-code">
                <span className="diff-line context"> &quot;scripts&quot;: &#123;</span>
                <span className="diff-line del">- &quot;test&quot;: &quot;echo no tests&quot;</span>
                <span className="diff-line add">+ &quot;test&quot;: &quot;vitest run&quot;,</span>
                <span className="diff-line add">+ &quot;lint&quot;: &quot;eslint src&quot;</span>
                <span className="diff-line context"> &#125;</span>
              </pre>
            </div>

            <div className="diff-file">
              <div className="diff-file-head">
                <div className="diff-file-path">
                  <span className="badge badge-green">Criado</span>
                  <span>src/modules/auth/__tests__/auth-schema.test.ts</span>
                </div>

                <span className="statistic-added mono">+10</span>
              </div>

              <pre className="diff-code">
                <span className="diff-line add">+ import &#123; describe, it, expect &#125; from &quot;vitest&quot;;</span>
                <span className="diff-line add">+ import &#123; loginSchema &#125; from &quot;../presentation/auth-schema&quot;;</span>
                <span className="diff-line add">+ describe(&quot;loginSchema&quot;, () =&gt; &#123; /* ... */ &#125;);</span>
              </pre>
            </div>
          </>
        )}
      </div>

      <div className="diff-actions">
        {diffDecision === "pending" && (
          <>
            <div
              className="field"
              style={{ marginBottom: 0 }}
            >
              <label htmlFor="reject-comment">Comentário opcional ao rejeitar (RF26 — enviado na próxima execução)</label>

              <input
                id="reject-comment"
                className="input"
                type="text"
                placeholder="Exemplo: Mantenha o script de lint separado e cubra senha com mais de 72 bytes."
                value={rejectComment}
                onChange={(event) => onRejectCommentChange(event.target.value)}
              />
            </div>

            <div className="diff-actions-row">
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Aprovação aplica todos os arquivos no projeto real via Guard.</span>

              <div className="approval-buttons">
                <button
                  className="button button-danger"
                  type="button"
                  disabled={isSubmitting}
                  onClick={onRejectDiff}
                >
                  Rejeitar
                </button>

                <button
                  className="button button-success"
                  type="button"
                  disabled={isSubmitting}
                  onClick={onRequestApproveDiff}
                >
                  {isSubmitting ? "Aplicando..." : "Aprovar tudo"}
                </button>
              </div>
            </div>
          </>
        )}

        {diffDecision === "approved" && (
          <div className="alert alert-success">
            <span>Alterações aprovadas e aplicadas no projeto real via Guard.</span>
          </div>
        )}

        {diffDecision === "rejected" && (
          <div className="alert alert-error">
            <span>
              {submittedRejectComment
                ? `Diff rejeitado. Comentário salvo para a próxima execução: "${submittedRejectComment}"`
                : "Diff rejeitado. Nenhuma alteração foi aplicada ao projeto real."}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
