# Módulo `execution`

Responsável pelo ciclo completo de execução do agente (iniciar tarefa, calcular diff, aprovar/rejeitar), gestão dos projetos do workspace, histórico (Logs), custos (Codeburn) e configurações do agente (`RF09`–`RF13`).

## Quem consome este módulo

- Telas operacionais em `src/components/`: `negan-shell.tsx`, `chat-view.tsx`, `diff-card.tsx`, `project-modal.tsx`, `logs-view.tsx`, `codeburn-view.tsx` e `settings-view.tsx` (via Server Actions em `presentation/actions/` e DTOs em `src/types/execution.ts` e `src/types/logs-cost-settings.ts`).

## Estrutura

- `domain/`: cálculo de custo (`cost.ts`), limites (`limits.ts`), parser ACP com Redator (`acp-event-parser.ts`) e flags endurecidas do Docker (`docker-arguments.ts`).
- `application/`: orquestração da execução (`run-execution.ts`), aprovação/rejeição via Guard (`approve-execution.ts`) e avaliação de consumo (`evaluate-execution-usage.ts`).
- `infrastructure/adapters/`: implementações das `Ports` (`acp-provider-adapter.ts`, `docker-sandbox-adapter.ts`, `prisma-storage-adapter.ts`).
- `infrastructure/database/`: queries diretas no Prisma (`prisma-project-db.ts`, `prisma-logs-cost-settings-db.ts`).
- `infrastructure/workspace-diff.ts`: estado pendente em memória e cálculo seguro de diff com validação de `realpath` e recusa de symlinks.
- `presentation/actions/`: Server Actions individuais (`start-execution-action.ts`, `approve-execution-action.ts`, `reject-execution-action.ts`, `list-projects-action.ts`, `create-project-action.ts`, `list-logs-action.ts`, `get-codeburn-action.ts`, `get-settings-action.ts`, `save-settings-limits-action.ts`, `save-sensitive-patterns-action.ts`).
- `presentation/validations/`: schemas Zod individuais (`start-execution-input-schema.ts`, `approve-execution-input-schema.ts`, `reject-execution-input-schema.ts`, `create-project-input-schema.ts`, `execution-limits-schema.ts`, `token-usage-schema.ts`, `settings-limits-schema.ts`, `sensitive-patterns-schema.ts`).
- `__tests__/`: testes unitários e de integração no Vitest.

## Regras

- `domain/` e `application/` dependem apenas de `domain/` e `src/shared/ports/`, nunca de `presentation/` ou `infrastructure/`.
- Limites de iterações e tempo ativo (`RF13`) valem mesmo quando o provedor não informa tokens.
