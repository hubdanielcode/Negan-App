# Changelog — Negan

Registro cronológico (mais recente no topo) das alterações do projeto para retomada rápida de contexto.

## Índice Rápido

| Data/Hora (UTC-3) | Tipo | Escopo | Resumo | Status |
| :--- | :--- | :--- | :--- | :--- |
| 02/01/2027 03:33 | `refactor` | `auth,editor` | Padronização `server-only` em `unavailable-editor-adapter.ts` e extração de queries Prisma de `google-loopback-service.ts` para `prisma-google-loopback-db.ts` | Concluído |
| 02/01/2027 03:09 | `docs` | `modules` | Atualização dos `README.md` de todos os módulos (`auth`, `editor`, `execution`, `guard`, `redactor`, `vault`) com consumidores, estrutura e regras | Concluído |
| 02/01/2027 03:08 | `refactor` | `modules,types` | Separação de `presentation/{actions,validations}` e `infrastructure/{adapters,database}` em todos os módulos e `RedactedTextDTO` em `src/types/redactor.ts` | Concluído |
| 02/01/2027 03:07 | `refactor` | `execution,ui` | Modularização de `knowledge-view.tsx` (< 500 linhas), correção de dependência em `evaluate-execution-usage.ts`, endurecimento de `workspace-diff.ts` e padronização `*DTO` | Concluído |
| 01/01/2027 22:45 | `test` | `execution,guard,docs` | Etapa 4 do MVP + Code Review independente `APROVADO`: teste de integração em disco (`mvp-flow-integration.test.ts`, 52 testes) e atualização de `docs/PENDENCIAS.md` | Concluído |
| 01/01/2027 22:42 | `feat` | `execution,vault,ui` | Etapa 3 do MVP: `VaultView`, `LogsView`, `CodeburnView` e `SettingsView` ligados ao `WindowsCredentialVault` e PostgreSQL (50 testes) | Concluído |
| 01/01/2027 22:28 | `feat` | `execution,ui` | Etapa 2 do MVP: Server Actions (`startExecutionAction`, `approveExecutionAction`, `rejectExecutionAction`), `workspace-diff` e ligação ao `ChatView` / `DiffCard` / `HighRiskModal` | Concluído |
| 01/01/2027 22:22 | `feat` | `execution,guard` | Etapa 1 do MVP: orquestrador `runExecution`, `approveExecution` e `rejectExecution` (50 testes) | Concluído |
| 01/01/2027 22:14 | `feat` | `ui` | Substituição dos dados das referências pelos dados reais do Negan (`SkillsView`, `SubAgents`, `MCP`, `Conhecimento`, `Pipeline` e `ModelSelector`) | Concluído |
| 01/01/2027 22:04 | `feat` | `ui` | Telas pixel-perfect das referências (`SubAgents`, `MCP`, `Conhecimento`, `Pipeline`, `Cérebro`, `ModelSelector`, `Sidebar` e `ActivityPanel`) | Concluído |
| 01/01/2027 20:53 | `feat` | `vault,execution` | Etapa B (3/3): `WindowsCredentialVault` (`VaultPort`), `DockerSandboxAdapter` (`SandboxPort`) e `AcpProviderAdapter` (`ProviderPort` com Zod + Redator) (42 testes) | Concluído |
| 01/01/2027 20:51 | `feat` | `guard` | Etapa B (2/3): `NodeFileAdapter` (`FilePort`) com exclusão de sensíveis, bloqueio de symlinks/traversal e aplicação atômica com rollback (36 testes) | Concluído |
| 01/01/2027 20:45 | `feat` | `execution,ui` | Etapa B (1/3): `PrismaStorageAdapter` (`StoragePort`), repositório e Server Actions de projetos e ligação do `ProjectModal` ao Supabase (34 testes) | Concluído |
| 01/01/2027 20:42 | `feat` | `electron,auth,prisma,docs` | Etapa A + C: Google OAuth loopback+PKCE no Electron, `preload.cjs`, TLS CA Supabase (`prod-ca-2021.crt`), `prisma db push` + RLS e transição PoC → MVP em `GEMINI.md` e `docs/PENDENCIAS.md` | Concluído |
| 01/01/2027 15:19 | `style` | `ui` | Aumento da logo do Negan no login, boas-vindas e sidebar + expressão mais alegre em `negan-logo.webp` | Concluído |
| 01/01/2027 03:29 | `feat` | `electron,editor` | Opção C: shell `electron@45.8.3` (`127.0.0.1`, `WebContentsView` isolada, preload mínimo) e módulo `src/modules/editor/` (28 testes) | Concluído |
| 01/01/2027 03:24 | `feat` | `prisma,auth,src` | Opção B (Prisma 7 + RLS + Auth.js v5 JWT + `src/proxy.ts`) e remoção completa de abreviações em `src/` (`rule-11`) | Concluído |
| 01/01/2027 02:42 | `style` | `src,rules,ui` | Regra 11 (`/* - ... - */`, espaçamento antes/depois de comentários `//` de "porquê") e modularização de `chat-view.tsx` | Concluído |
| 01/01/2027 02:01 | `refactor` | `modules` | Padronização dos módulos (`execution`, `guard`, `redactor`) com `domain/`, `application/`, `presentation/` e `README.md` | Concluído |
| 01/01/2027 01:51 | `refactor` | `architecture` | Migração para monólito modular (`src/modules/<contexto>/` + `src/shared/`) e atualização de `GEMINI.md`, regras e skills | Concluído |
| 01/01/2027 01:44 | `skill` | `agents` | Adaptação das 7 skills importadas (`add-unit-test`, `pre-commit-check`, `setup-auth`, `add-crud-feature`, `generate-changelog`, `nextjs-prisma7-setup`, `shadcn-select-with-icon`) para as regras e stack do Negan | Concluído |
| 01/01/2027 01:22 | `feat` | `core,guard,redactor` | Fundação pura do MVP: `vitest@5.1.2`, `zod@4.6.7`, 6 portas, Redator, Guard, limites e custos (20 testes) | Concluído |
| 31/12/2026 19:51 | `skill` | `code-review` | Criação da skill `code-review` com subagente revisor independente (Regras 01–10) | Concluído |
| 31/12/2026 17:18 | `feat` | `ui,deps` | Aplicação de Tailwind CSS `4.3.5` e `lucide-react` `1.98.0` (ADR-013) | Concluído |
| 31/12/2026 16:28 | `docs` | `rules` | Criação das regras `03` a `10` em PT-BR adaptadas à stack do Negan | Concluído |
| 31/12/2026 16:20 | `docs` | `rules` | Padronização de `rule-01` (`src/proxy.ts`) e `rule-02` (limite e exceções) em PT-BR | Concluído |
| 31/12/2026 16:02 | `refactor` | `components,rules` | Rule 01 de segurança em PT-BR, `src/types/ui.ts` e `src/components/` por domínio | Concluído |
| 31/12/2026 15:52 | `refactor` | `ui,rules` | Modularização de `negan-shell.tsx` e `globals.css` (< 500 linhas) + rule `file-size-limit` | Concluído |
| 31/12/2026 15:08 | `feat` | `ui,docs` | Interface Negan em Next.js, ADRs (0001-0013) e docs de arquitetura | Concluído |

---

## Histórico de Alterações

### [2027-01-02 03:33 UTC-3] `server-only` em `editor` e Extração do Banco em `auth` (`refactor` · `auth,editor`)

- **O quê:** Aplicadas as duas melhorias do Code Review para isolar `prisma` fora de `auth/application/` e padronizar `server-only` no adaptador de fallback do editor.
- **Quando:** 02/01/2027 às 03:33 (UTC-3).
- **Como:**
  - `src/modules/auth/infrastructure/database/prisma-google-loopback-db.ts` *(criado)* — extraída a função `resolveOrLinkGoogleUser` com `import "server-only"`.
  - `src/modules/auth/application/google-loopback-service.ts` e `src/modules/auth/README.md` *(alterados)* — removida a dependência direta de `@/shared/database/prisma` em `application/`.
  - `src/modules/editor/infrastructure/adapters/unavailable-editor-adapter.ts` e `src/modules/editor/__tests__/editor-security.test.ts` *(alterados)* — adicionado `import "server-only"` e mock no Vitest.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (16 arquivos / 52 testes passando).

### [2027-01-02 03:09 UTC-3] Atualização dos READMEs dos Módulos (`docs` · `modules`)

- **O quê:** Atualizados os `README.md` dos módulos para refletir quem consome cada módulo, a estrutura `actions/`/`validations/` e `adapters/`/`database/` e as regras arquiteturais.
- **Quando:** 02/01/2027 às 03:09 (UTC-3).
- **Como:**
  - `src/modules/auth/README.md`, `src/modules/editor/README.md`, `src/modules/execution/README.md`, `src/modules/guard/README.md`, `src/modules/redactor/README.md` *(alterados)* e `src/modules/vault/README.md` *(criado)*.
- **Resultado:** `Concluído` — documentação alinhada com a árvore atual de arquivos.

### [2027-01-02 03:08 UTC-3] Separação por Responsabilidade em `presentation/` e `infrastructure/` (`refactor` · `modules,types`)

- **O quê:** Padronizada a separação de um arquivo por Server Action em `presentation/actions/`, um arquivo por schema Zod em `presentation/validations/`, e separação de `infrastructure/adapters/` vs `infrastructure/database/` em todos os módulos.
- **Quando:** 02/01/2027 às 03:08 (UTC-3).
- **Como:**
  - `src/modules/vault/presentation/{actions,validations}` *(criados)* — ações do Cofre movidas de `execution` para o módulo `vault`.
  - `src/modules/auth/presentation/{actions,validations}`, `src/modules/editor/{presentation/validations,infrastructure/adapters}`, `src/modules/guard/{presentation/validations,infrastructure/adapters}`, `src/modules/execution/{presentation/{actions,validations},infrastructure/{adapters,database}}` *(reorganizados)*.
  - `src/types/execution.ts`, `src/types/logs-cost-settings.ts`, `src/types/redactor.ts` *(criados)* e `src/modules/redactor/application/redact-agent-output.ts` *(alterado)* — DTOs centralizados em `src/types/`.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (16 arquivos / 52 testes passando).

### [2027-01-02 03:07 UTC-3] Correções de Code Review, Limite de Linhas e Endurecimento de Diff (`refactor` · `execution,ui`)

- **O quê:** Resolvidos os apontamentos do Code Review: divisão de `knowledge-view.tsx` (< 500 linhas), correção da direção de dependência em `evaluate-execution-usage.ts`, verificação de `realpath`/symlinks em `workspace-diff.ts` e padronização de `*DTO` em maiúsculo.
- **Quando:** 02/01/2027 às 03:07 (UTC-3).
- **Como:**
  - `src/components/knowledge/knowledge-types.ts`, `src/components/knowledge/knowledge-graph-data.ts` *(criados)* e `src/components/knowledge/knowledge-view.tsx` *(alterado, 499 linhas)*.
  - `src/modules/execution/application/evaluate-execution-usage.ts` *(alterado)* — passou a usar `parseTokenUsage` de `../domain/cost` (Regra 06).
  - `src/modules/execution/infrastructure/workspace-diff.ts` *(alterado)* — `readSafeTextOrBinary` valida `validateRelativePath`, prefixo `realpath` e recusa links simbólicos via `lstat`.
  - Padronizados `ExecutionLogDTO`, `CodeburnBarDTO`, `CodeburnSummaryDTO`, `UserSettingsDTO`, `ExecutionDiffFileDTO`, `ExecutionRunDTO` e `ProjectSummaryDTO`.
- **Resultado:** `Concluído` — `npm run typecheck` OK, `npm test` OK (16 arquivos / 52 testes passando).

### [2027-01-01 22:45 UTC-3] Etapa 4 (Integração MVP) e Code Review Independente (`test` · `execution,guard,docs`)

- **O quê:** Validado o ciclo ponta a ponta do MVP em disco (`NodeFileAdapter` + `runExecution` + `computeWorkspaceDiff` + `approveExecution`), atualizado `docs/PENDENCIAS.md` e concluído o `code-review` independente com parecer `APROVADO`.
- **Quando:** 01/01/2027 às 22:45 (UTC-3).
- **Como:**
  - `src/modules/execution/__tests__/mvp-flow-integration.test.ts` *(criado)* — 2 testes de integração em disco real (`os.tmpdir()`): cópia isolada excluindo `.env`, cálculo de diff, aplicação atômica via Guard e bloqueio por conflito quando o arquivo real é alterado durante a execução.
  - `docs/PENDENCIAS.md` *(alterado)* — registrado status do fluxo MVP validado em disco, checagem do Docker Desktop (daemon não ativo no ambiente no momento) e pendência de aprovação para `@playwright/test`.
  - Code Review independente (`research`) executado sobre todos os arquivos das Etapas 1–4 contra as Regras 01–10 e `GEMINI.md` → `APROVADO`.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (16 arquivos / 52 testes passando).
- **Retomada:** Ligar o Docker Desktop para medição real de contêiner no Windows e decidir sobre instalação de `@playwright/test` para E2E de browser.

### [2027-01-01 22:42 UTC-3] Telas Operacionais Ligadas aos Dados Reais (`feat` · `execution,vault,ui`)

- **O quê:** Concluída a Etapa 3 conectando `VaultView`, `LogsView`, `CodeburnView` e `SettingsView` ao `WindowsCredentialVault` e ao PostgreSQL via Prisma (com `CodeView` já integrado à bridge `window.neganDesktop`).
- **Quando:** 01/01/2027 às 22:42 (UTC-3).
- **Como:**
  - `src/modules/execution/infrastructure/prisma-operations-repository.ts` *(criado)* — consultas isoladas por `ownerId` para logs de execução, agregação de custos/tokens do Codeburn e leitura/gravação de `AgentConfig` e `Setting`.
  - `src/modules/execution/presentation/operations-actions.ts` *(criado)* — Server Actions autenticadas e validadas com Zod (`listLogsAction`, `getCodeburnAction`, `getVaultStatusAction`, `saveVaultCredentialAction`, `removeVaultCredentialAction`, `getSettingsAction`, `saveSettingsLimitsAction`, `saveSensitivePatternsAction`).
  - `src/components/vault/vault-view.tsx`, `src/components/logs/logs-view.tsx`, `src/components/codeburn/codeburn-view.tsx` e `src/components/settings/settings-view.tsx` *(alterados)* — removidos dados fictícios; exibição de status real do Cofre (sem retornar segredos ao cliente), histórico e métricas reais do banco e persistência de limites/padrões sensíveis.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (15 arquivos / 50 testes passando).
- **Retomada:** Próximo passo é a Etapa 4 (validação com Docker Desktop + Playwright E2E e fechamento de `docs/PENDENCIAS.md`).

### [2027-01-01 22:28 UTC-3] Server Actions de Execução e Ligação à UI (`feat` · `execution,ui`)

- **O quê:** Concluída a Etapa 2 ligando o fluxo de pedir tarefa, revisar diff real, confirmar alto risco e aprovar/rejeitar no `ChatView` ao orquestrador e ao Guard no servidor.
- **Quando:** 01/01/2027 às 22:28 (UTC-3).
- **Como:**
  - `src/modules/execution/infrastructure/workspace-diff.ts` *(criado)* — calcula `FileDiffEntry[]` entre projeto real e cópia isolada (`node:fs/promises`), gerencia estado pendente por `userId:executionId` no servidor e limpa pastas temporárias.
  - `src/modules/execution/presentation/execution-schemas.ts` e `src/modules/execution/presentation/execution-actions.ts` *(alterado/criado)* — `startExecutionAction`, `approveExecutionAction` e `rejectExecutionAction` com `auth()`, Zod, validação de posse no Prisma e tratamento `{ code, cause, action }`.
  - `src/components/chat/diff-card.tsx`, `src/components/chat/high-risk-modal.tsx`, `src/components/chat/chat-view.tsx`, `src/components/layout/activity-panel.tsx` e `src/components/layout/negan-shell.tsx` *(alterados)* — exibição de diff real, alerta dinâmico de alto risco, telemetria de custo/tokens e bloqueio seguro quando nenhum projeto está selecionado ou o Guard nega.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (15 arquivos / 50 testes passando).
- **Retomada:** Próximo passo é a Etapa 3 (ligar `VaultView`, `LogsView`, `CodeburnView`, `SettingsView` e `CodeView` aos dados reais).

### [2027-01-01 22:22 UTC-3] Orquestrador de Execução e Aprovação Guard (`feat` · `execution,guard`)

- **O quê:** Implementada a Etapa 1 do fluxo ponta a ponta do MVP com os casos de uso `runExecution`, `approveExecution` e `rejectExecution` acoplados exclusivamente às Portas (`FilePort`, `SandboxPort`, `ProviderPort`, `StoragePort`).
- **Quando:** 01/01/2027 às 22:22 (UTC-3).
- **Como:**
  - `src/modules/execution/application/run-execution.ts` *(criado)* — cria execução no `StoragePort`, filtra arquivos sensíveis/symlinks via `filterWorkspaceCopyEntries`, gera hashes de baseline, copia para `workCopyPath`, inicia contêiner Docker via `SandboxPort` (com `stop()` garantido em `finally`), executa `ProviderPort` redigindo eventos via `redactAgentOutput`, calcula custo/limites e finaliza em `AWAITING_APPROVAL`, `CANCELLED` ou `FAILED`.
  - `src/modules/execution/application/approve-execution.ts` *(criado)* — exige segunda confirmação para caminhos de alto risco (`isHighRiskDiffPath`), valida integridade via Guard (`verifyDiffBeforeApply`), aplica diff atomicamente (`applyDiffAtomically`) e implementa `rejectExecution` com comentário redigido.
  - `src/modules/execution/__tests__/run-execution.test.ts` e `src/modules/execution/__tests__/approve-execution.test.ts` *(criados)* — 8 testes unitários determinísticos com fakes das Portas.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (15 arquivos / 50 testes passando).
- **Retomada:** Próximo passo é a Etapa 2 (Server Actions de execução/aprovação + ligação ao `ChatView` / `DiffCard` / `HighRiskModal`).

### [2027-01-01 22:14 UTC-3] Alinhamento das views aos dados reais do Negan (`feat` · `ui`)

- **O quê:** Removidos os dados fictícios herdados das referências e populadas as telas com os agentes, skills, MCPs, documentos, ADRs e provedores reais do Negan (mantendo `brain-view.tsx` intacto).
- **Quando:** 01/01/2027 às 22:14 (UTC-3).
- **Como:**
  - `src/components/skills/skills-view.tsx` *(criado)* e `src/types/ui.ts`, `src/components/layout/negan-shell.tsx` *(alterados)* — tela `Skills` listando as 8 skills de `.agents/skills/`.
  - `src/components/subagents/subagents-view.tsx`, `src/components/mcp/mcp-servers-view.tsx` *(alterados)* — 8 subagentes disponíveis no ambiente e 4 servidores MCP reais (`figma_figma`, `gemini-api_gemini-api-docs`, `supabase_mcp`, `vercel-plugin_vercel`).
  - `src/components/knowledge/knowledge-view.tsx`, `src/components/pipeline/pipeline-view.tsx`, `src/components/pipeline/new-pipeline-modal.tsx` *(alterados)* — grafo com módulos, ADRs e regras do Negan; pipeline `Negan MVP` (`1 Req` → `11 Apply`, badge `agy`).
  - `src/components/chat/model-selector-popover.tsx`, `src/components/chat/chat-composer.tsx`, `src/components/layout/sidebar.tsx`, `src/components/layout/activity-panel.tsx` *(alterados)* — provedor `Antigravity (agy)` + `Gemini`, chips de `Guard ativo` e `Skills`, e painel de atividade com estado do Guard/Redator.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (13 arquivos / 42 testes passando).

### [2027-01-01 22:04 UTC-3] Interface completa baseada nas referências (`feat` · `ui`)

- **O quê:** Implementado o conjunto completo de telas e controles do front-end conforme `public/references/`, mantendo a arquitetura modular (< 500 linhas por arquivo em `src/`).
- **Quando:** 01/01/2027 às 22:04 (UTC-3).
- **Como:**
  - `src/types/ui.ts`, `src/components/layout/sidebar.tsx`, `src/components/layout/activity-panel.tsx`, `src/components/layout/negan-shell.tsx` *(alterados)* — navegação completa na ordem das referências, barra de cotas por provedor no painel de atividade e abertura inicial na tela de boas-vindas do Chat.
  - `src/components/chat/chat-view.tsx`, `src/components/chat/chat-composer.tsx`, `src/components/chat/model-selector-popover.tsx` *(alterados/criado)* — tela de boas-vindas, toggles de permissões/Telegram/Swarm e popover multi-provider em 2 colunas com busca, contexto e favoritos.
  - `src/components/subagents/subagents-view.tsx`, `src/components/mcp/mcp-servers-view.tsx` *(criados)* — grid de SubAgents com abas/filtros e lista de servidores MCP com toggles, comandos e variáveis de ambiente.
  - `src/components/knowledge/knowledge-view.tsx` *(criado)* — hub de Conhecimento com grafo SVG interativo, filtros por tipo, zoom e inspeção de nós.
  - `src/components/pipeline/pipeline-view.tsx`, `src/components/pipeline/new-pipeline-modal.tsx` *(criados)* — stepper de fases e sprints, detalhes históricos por fase, relatório de métricas e modal `Novo Pipeline`.
  - `src/components/brain/brain-view.tsx` *(criado)* — abas `Soul`, `User` (perfil atualizado com portfólio e projetos), `Regras`, `Memória`, `Semântica` e `Resumos`.
- **Resultado:** `Concluído` — `pre-commit-check.ps1` (`ALL CHECKS PASSED`), `npm run typecheck` OK, `npm test` OK (13 arquivos / 42 testes passando) e `npm run build` OK.

### [2027-01-01 15:19 UTC-3] Ajuste de tamanho e expressão da logo (`style` · `ui`)

- **O quê:** Aumentado o tamanho da logo do Negan na tela de login, boas-vindas do chat e barra lateral, e ajustada a expressão do gatinho para ficar mais alegre.
- **Quando:** 01/01/2027 às 15:19 (UTC-3).
- **Como:**
  - `public/logo/negan-logo.webp` *(alterado)* — expressão do gatinho atualizada (olhos mais brilhantes e sorriso sutil `:3`), rosto alinhado na horizontal, fundo transparente em WebP `512x512` com máscara erodida para preservar pelos e bigodes brancos sem vazamento, e margens aparadas.
  - `src/app/styles/base-and-login.css` *(alterado)* — `.login-logo` ajustada para `80px` e removida a borda/caixa ao redor.
  - `src/app/styles/chat.css` *(alterado)* — `.welcome-logo-box` ajustada para `80px` (`border-radius: 18px`).
  - `src/app/styles/layout.css` *(alterado)* — `.brand-logo-small` ajustada para `28px` e removida a borda/caixa ao redor.
- **Resultado:** `Concluído` (`npm run typecheck` e `npm test` passaram com 7 arquivos / 28 testes).

### [2027-01-01 03:29 UTC-3] Shell Electron e Editor Host (`feat` · `electron,editor`)

- **O quê:** Implementada a Opção C com shell desktop `electron@45.8.3` (MIT), `WebContentsView` isolada para o `openvscode-server` em `127.0.0.1` e módulo `src/modules/editor/`.
- **Quando:** 01/01/2027 às 03:29 (UTC-3).
- **Como:**
  - `package.json` *(alterado)* — `electron@45.8.3`, `"main": "electron/main.mjs"` e `"electron:start": "electron ."`.
  - `electron/main.mjs`, `electron/preload.mjs`, `electron/loopback-network.mjs`, `electron/next-server.mjs`, `electron/editor-host.mjs` e `electron/ipc-handlers.mjs` *(criados)* — processo principal modularizado: servidor Next.js local em `127.0.0.1` (porta aleatória), `BrowserWindow` endurecida (`contextIsolation`, `sandbox`, `nodeIntegration: false`, `setWindowOpenHandler` negando popups), `WebContentsView` do Editor Host sem preload e restrita à origem local com token por sessão (`globalThis.crypto.getRandomValues`), e abertura de OAuth Google apenas via `shell.openExternal` HTTPS.
  - `src/modules/editor/*` *(criado)* — validação de origem/token (`domain/`), serviço resiliente (`application/`), fallback `EDITOR_UNAVAILABLE` (`infrastructure/`), schemas Zod (`presentation/`), `README.md` e 4 testes unitários.
- **Resultado:** `Concluído` (`node --check` e `pre-commit-check.ps1` passaram com `ALL CHECKS PASSED`, 7 arquivos / 28 testes).
- **Retomada:** Testar `npm run electron:start` manualmente no Windows para validar a janela Electron + `WebContentsView` com o editor local.

### [2027-01-01 03:24 UTC-3] Banco (Prisma 7 + RLS), Autenticação (Auth.js JWT) e Código Sem Abreviações (`feat` · `prisma,auth,src`)

- **O quê:** Implementada a Opção B (Prisma 7 com PostgreSQL no Supabase, lockdown de RLS, módulo `auth` e Auth.js v5 JWT em `src/proxy.ts`) e aplicada a proibição estrita de abreviações em todo o `src/` (código, identificadores, arquivos e CSS) pela Regra 11.
- **Quando:** 01/01/2027 às 03:24 (UTC-3).
- **Como:**
  - `package.json`, `prisma.config.ts`, `.env.example`, `.gitignore`, `next.config.ts` *(criados/alterados)* — `prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg@8.23.1`, `next-auth@5.0.0-beta.32`, `@auth/prisma-adapter@2.11.3`, `bcryptjs@3.0.3`, `server-only@0.0.1`; CSP e `frame-ancestors 'none'` configurados.
  - `src/prisma/schema.prisma`, `src/prisma/rls-lockdown.sql` e `src/shared/database/prisma.ts` *(criados)* — modelos do MVP, RLS fechado (`anon`/`authenticated` revogados) e singleton `server-only` com TLS verificado.
  - `src/modules/auth/*`, `src/auth.config.ts`, `src/auth.ts`, `src/proxy.ts` e `src/app/api/auth/[...nextauth]/route.ts` *(criados)* — `bcryptjs` assíncrono custo 12 (12 caracteres / 72 bytes UTF-8), `sessionVersion`, `compare` dummy, bloqueio por tentativas, `email_verified === true` no Google e 4 testes unitários.
  - `.agents/rules/rule-11-code-formatting.md`, `src/shared/*`, `src/modules/*`, `src/components/*`, `src/app/styles/*.css` e `src/types/ui.ts` *(alterados)* — proibição e remoção de abreviações em código e CSS (`err` → `failure`, `execState` → `executionState`, `activeMs` → `activeMilliseconds`, `--bg-*` → `--background-*`, `.btn*` → `.button*`, `.msg*` → `.message*`, `.nav-*` → `.navigation-*`, `nav-icon.tsx` → `navigation-icon.tsx`).
  - `.agents/skills/pre-commit-check/scripts/pre-commit-check.ps1` *(alterado)* — uso de `-LiteralPath` para suportar `[...nextauth]` e exclusão de `src/prisma/generated/`.
- **Resultado:** `Concluído` (`npx prisma generate` e `pre-commit-check.ps1` passaram com `ALL CHECKS PASSED`, 6 arquivos / 24 testes).
- **Retomada:** Confirmar com o desenvolvedor antes de rodar `npx prisma db push` / aplicar `src/prisma/rls-lockdown.sql` no Supabase.

### [2027-01-01 02:42 UTC-3] Padronização de espaçamento, comentários e modularização do Chat (`style` · `src,rules,ui`)

- **O quê:** Atualizada a Regra 11 e padronizado todo o `src/` com espaçamento antes e depois de comentários, separadores `/* - ... - */`, comentários `//` focados no "porquê" e extração de subcomponentes do `ChatView`.
- **Quando:** 01/01/2027 às 02:42 (UTC-3).
- **Como:**
  - `.agents/rules/rule-11-code-formatting.md` *(criado/atualizado)* — espaçamento antes e depois de comentários, separador `/* - ... - */` e comentários explicando o porquê.
  - `src/components/chat/diff-card.tsx` e `src/components/chat/chat-composer.tsx` *(criados)* — extraídos de `src/components/chat/chat-view.tsx` para manter cada arquivo bem abaixo de 500 linhas (`Regra 02`).
  - `src/shared/*`, `src/types/ui.ts`, `src/modules/*`, `src/components/*` e `src/app/*` *(alterados)* — aplicados espaçamentos e comentários no padrão definido.
- **Resultado:** `Concluído` (`pre-commit-check.ps1` passou com `ALL CHECKS PASSED`).

### [2027-01-01 02:01 UTC-3] Padronização das camadas nos módulos (`refactor` · `modules`)

- **O quê:** Adicionadas as camadas `application/`, `presentation/` e `README.md` em todos os módulos atuais (`execution`, `guard`, `redactor`), alinhando ao padrão do `psiquia`.
- **Quando:** 01/01/2027 às 02:01 (UTC-3).
- **Como:**
  - `src/modules/execution/` *(alterado)* — adicionados `application/evaluate-execution-usage.ts`, `presentation/execution-schemas.ts` e `README.md`.
  - `src/modules/guard/` *(alterado)* — adicionados `presentation/guard-schemas.ts` e `README.md`.
  - `src/modules/redactor/` *(alterado)* — adicionados `application/redact-agent-output.ts`, `presentation/redactor-view-model.ts` e `README.md`.
- **Resultado:** `Concluído` (`pre-commit-check.ps1` passou com `ALL CHECKS PASSED`).

### [2027-01-01 01:51 UTC-3] Estrutura de monólito modular por contexto (`refactor` · `architecture`)

- **O quê:** Reorganizada a base do MVP para o padrão de monólito modular por contexto (`src/modules/<contexto>/{domain,application,infrastructure,presentation}` + `src/shared/`), alinhando `GEMINI.md`, regras e skills.
- **Quando:** 01/01/2027 às 01:51 (UTC-3).
- **Como:**
  - `src/shared/errors.ts` e `src/shared/ports/*` *(criados)* — contratos transversais movidos de `src/types/errors.ts` e `src/ports/`.
  - `src/modules/redactor/*`, `src/modules/guard/*` e `src/modules/execution/*` *(criados)* — módulos com camadas `domain/`, `application/` e `__tests__/`.
  - `src/core/`, `src/guard/`, `src/ports/`, `src/redactor/`, `src/types/errors.ts` *(removidos)*.
  - `GEMINI.md` (seção 8), `.agents/rules/rule-02-file-size-limit.md`, `rule-06-clean-architecture.md` e skills (`add-crud-feature`, `add-unit-test`, `nextjs-prisma7-setup`) *(alterados)* para refletir `src/modules/` e `src/shared/`.
- **Resultado:** `Concluído` (`pre-commit-check.ps1` passou com `ALL CHECKS PASSED`, 5 arquivos / 20 testes no Vitest).

### [2027-01-01 01:44 UTC-3] Adaptação das skills para o Negan (`skill` · `agents`)

- **O quê:** Adaptadas 7 skills em `.agents/skills/` que ainda traziam referências do projeto anterior (`psiquia`, `node:test`, `src/middleware.ts`, `crypto.randomBytes`, `CHANGELOG.md` na raiz) para a arquitetura e Regras 01–10 do Negan.
- **Quando:** 01/01/2027 às 01:44 (UTC-3).
- **Como:**
  - `.agents/skills/add-unit-test/SKILL.md` *(alterado)* — Vitest (`vitest run`) e `src/<module>/__tests__/` (Regra 09).
  - `.agents/skills/pre-commit-check/SKILL.md` e `scripts/pre-commit-check.ps1` *(alterados)* — checagem de `.env` staged, limite de 500 linhas em `src/` (Regra 02), `typecheck` e `npm test`.
  - `.agents/skills/generate-changelog/SKILL.md` *(alterado)* — apontado para `docs/CHANGELOG.md` e escopos do Negan.
  - `.agents/skills/setup-auth/SKILL.md` *(alterado)* — `src/proxy.ts`, `sessionVersion`, `bcryptjs` custo 12 (12 chars / 72 bytes UTF-8), `crypto.getRandomValues`, `AUTH_FAILED` e Google OAuth loopback+PKCE (`ADR-011`).
  - `.agents/skills/add-crud-feature/SKILL.md`, `nextjs-prisma7-setup/SKILL.md` e `shadcn-select-with-icon/SKILL.md` *(alterados)* — alinhados a `src/ports/`, `src/core/`, `src/adapters/`, `{ code, cause, action }` e política de dependências do `GEMINI.md`.
- **Resultado:** `Concluído` (`pre-commit-check.ps1` passou com `ALL CHECKS PASSED`).

### [2027-01-01 01:22 UTC-3] Fundação pura do MVP e suíte Vitest (`feat` · `core,guard,redactor`)

- **O quê:** Instalados `zod@4.6.7` (MIT) e `vitest@5.1.2` (MIT); criados contrato de erro `{ code, cause, action }`, as 6 portas puras (`src/ports/`), Redator (`src/redactor/`), Guard em falha fechada (`src/guard/`) e controle de limites e custos (`src/core/`).
- **Quando:** 01/01/2027 às 01:22 (UTC-3).
- **Como:**
  - `package.json` e `vitest.config.ts` *(alterado/criado)* — scripts `test`/`test:watch` e alias `@/*`.
  - `src/types/errors.ts`, `src/ports/*`, `src/redactor/*`, `src/guard/*`, `src/core/*` *(criados)* — núcleo puro desacoplado de adaptadores externos, com 5 arquivos de teste (20 testes passando).
- **Resultado:** `Concluído` (`npm run typecheck` e `npm test` sem erros).

### [2026-12-31 19:51 UTC-3] Skill `code-review` com subagente revisor (`skill` · `code-review`)

- **O quê:** Criada a skill `.agents/skills/code-review/SKILL.md` para acionar um subagente independente (somente leitura) que audita alterações em `src/` contra as Regras 01–10, `GEMINI.md` e `npm run typecheck`/`npm test`.
- **Quando:** 31/12/2026 às 19:51 (UTC-3).
- **Como:**
  - `.agents/skills/code-review/SKILL.md` *(criado)* — fluxo Maker / Checker com `invoke_subagent` e checklist completo das Regras 01–10.
- **Resultado:** `Concluído`.

### [2026-12-31 17:18 UTC-3] Tailwind CSS e `lucide-react` na interface (`feat` · `ui,deps`)

- **O quê:** Aplicada a ADR-013 com instalação de Tailwind CSS v4 e `lucide-react` em versões exatas fixadas, configurando PostCSS e substituindo os SVGs manuais da sidebar, composer e painel Atividade por ícones do `lucide-react`.
- **Quando:** 31/12/2026 às 17:18 (UTC-3).
- **Como:**
  - `package.json` *(alterado)* — `lucide-react@1.98.0` (ISC), `tailwindcss@4.3.5` (MIT), `@tailwindcss/postcss@4.3.5` (MIT).
  - `postcss.config.mjs` e `src/app/globals.css` *(criado/alterado)* — integração `@tailwindcss/postcss` e `@import "tailwindcss";`.
  - `src/components/ui/nav-icon.tsx`, `src/components/chat/chat-view.tsx`, `src/components/layout/activity-panel.tsx` *(alterados)* — ícones `lucide-react`.
- **Resultado:** `Concluído` — `npm run typecheck` OK; `npm run build` OK.

### [2026-12-31 16:28 UTC-3] Conjunto completo de regras do Negan (`docs` · `rules`)

- **O quê:** Criadas as regras `rule-03` a `rule-10` em `.agents/rules/`, todas em português, enxutas e adaptadas à arquitetura e stack reais do Negan (Electron, Next.js com `src/proxy.ts`, Prisma/Supabase, Auth.js JWT, Vitest, Guard, Redator, Docker/ACP e Windows Credential Manager).
- **Quando:** 31/12/2026 às 16:28 (UTC-3).
- **Como:**
  - `.agents/rules/rule-03-async-performance.md` *(criado)* — async/await, timeouts e cancelamento limpo em ACP/Docker/Editor Host.
  - `.agents/rules/rule-04-secrets-vault.md` *(criado)* — Credential Manager (`VaultPort`), Redator e exclusão de sensíveis da cópia.
  - `.agents/rules/rule-05-session-hardening.md` *(criado)* — cookies, `src/proxy.ts`, `sessionVersion` e vinculação segura (`ADR-011`).
  - `.agents/rules/rule-06-clean-architecture.md` *(criado)* — camadas `domain/application/infrastructure/presentation` e Guard único.
  - `.agents/rules/rule-07-credentials-hygiene.md` *(criado)* — `bcryptjs` custo 12 (12 chars / 72 bytes) e `crypto.getRandomValues`.
  - `.agents/rules/rule-08-error-handling.md` *(criado)* — contrato `{ code, cause, action }` em PT-BR e falha fechada.
  - `.agents/rules/rule-09-test-first.md` *(criado)* — testes unitários com Vitest para módulos críticos.
  - `.agents/rules/rule-10-commit-discipline.md` *(criado)* — Conventional Commits, varredura de segredos e isolamento de ambiente.
- **Resultado:** `Concluído` — conjunto `rule-01` a `rule-10` completo em `.agents/rules/`.

### [2026-12-31 16:20 UTC-3] Padronização das regras de segurança e tamanho (`docs` · `rules`)

- **O quê:** Padronizadas as regras em `.agents/rules/` para português (`Regra`), atualizando `middleware` para `src/proxy.ts` na Regra 01 e reestruturando a Regra 02 (`rule-02-file-size-limit.md`) com exceções explícitas para `CHANGELOG.md`, `docs/` e `poc/`.
- **Quando:** 31/12/2026 às 16:20 (UTC-3).
- **Como:**
  - `.agents/rules/rule-01-security-isolation.md` *(alterado)* — uso de `Regra` e `src/proxy.ts`.
  - `.agents/rules/rule-02-file-size-limit.md` *(criado em substituição a `file-size-limit.md`)* — estrutura completa em PT-BR e exceção explícita para `CHANGELOG.md`.
- **Resultado:** `Concluído` — `npm run typecheck` OK.

### [2026-12-31 16:02 UTC-3] Rule 01 de segurança e `src/components/` por domínio (`refactor` · `components,rules`)

- **O quê:** Criada a `Rule 01 - Isolamento de Segurança` em português no padrão completo de auditoria, isentadas rules e docs do limite de 500 linhas, movido `types.ts` para `src/types/ui.ts` e reorganizado `src/components/` em subpastas por domínio (`auth`, `layout`, `chat`, `code`, `logs`, `codeburn`, `vault`, `settings`, `ui`).
- **Quando:** 31/12/2026 às 16:02 (UTC-3).
- **Como:**
  - `.agents/rules/rule-01-security-isolation.md` *(criado)* — fronteiras de segurança, restrições e checklist de auditoria para a stack do Negan.
  - `.agents/rules/file-size-limit.md` *(alterado)* — isenta `.agents/rules/*.md` e `docs/` do limite de 500 linhas.
  - `src/types/ui.ts` *(movido de `src/components/types.ts`)* e `src/components/{auth,layout,chat,code,logs,codeburn,vault,settings,ui}/` *(reorganizados)*.
  - `src/app/page.tsx` e `docs/architecture/file-structure.md` *(alterados)*.
- **Resultado:** `Concluído` — `npm run typecheck` OK; `npm run build` OK.

### [2026-12-31 15:52 UTC-3] Modularização abaixo de 500 linhas e rule permanente (`refactor` · `ui,rules`)

- **O quê:** Criada a rule permanente `file-size-limit.md` limitando arquivos em `src/` a no máximo 500 linhas, e refatorados `src/components/negan-shell.tsx` (de 1030 para 152 linhas) e `src/app/globals.css` (de 1463 para 4 linhas + 4 parciais) em módulos menores em `kebab-case`.
- **Quando:** 31/12/2026 às 15:52 (UTC-3).
- **Como:**
  - `.agents/rules/file-size-limit.md` *(criado)* — rule `always_on` proibindo arquivos acima de 500 linhas em `src/`.
  - `src/components/` *(criados/alterados)* — `types.ts` (44), `login-screen.tsx` (79), `activity-panel.tsx` (98), `sidebar.tsx` (131), `negan-shell.tsx` (152), `secondary-views.tsx` (298), `chat-view.tsx` (331).
  - `src/app/styles/` *(criados)* — `base-and-login.css` (330), `layout.css` (301), `chat.css` (432), `views-and-modals.css` (400), importados em `src/app/globals.css` (4).
- **Resultado:** `Concluído` — todos os arquivos em `src/` abaixo de 500 linhas; `npm run typecheck` OK; `npm run build` OK.

### [2026-12-31 15:08 UTC-3] Interface Negan, ADRs e documentação de arquitetura (`feat` · `ui,docs`)

- **O quê:** Estruturada a interface do Negan em Next.js + React + TypeScript (`src/app/` e `src/components/`), com a paleta escura/âmbar de `public/references/`, composer fiel à referência, todas as telas do MVP + "Em breve" (`RF23`), e documentadas as decisões arquiteturais em `docs/adr/` e a arquitetura em `docs/architecture/`.
- **Quando:** 31/12/2026 às 15:08 (UTC-3).
- **Como:**
  - `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` *(alterados)* — App Router único e design system dark com acento âmbar.
  - `src/components/negan-shell.tsx`, `src/components/nav-icon.tsx` *(criados)* — telas de Login, Chat + Diff/Atividade, Código, Logs, Codeburn, Vault, Settings e Em breve, com ícones SVG monocromáticos e composer idêntico à referência.
  - `package.json`, `tsconfig.json`, `next.config.ts` *(alterados)* — `next@15.3.2`, `react@19.1.0`, `typescript@5.8.3`, `strict: true`, servidor local em `127.0.0.1:3000`.
  - `docs/adr/0001` a `0013` *(criados)* — registro e revisão de todas as ADRs do projeto.
  - `docs/architecture/` *(criados)* — `system-overview.md`, `dependency-rules.md`, `module-boundaries.md`, `file-structure.md`, `how-it-works.md` e `layering.md`.
- **Resultado:** `Concluído` — `npm run typecheck` OK (`tsc --noEmit` sem erros).
- **Retomada:** Rodar `npm run dev` (`http://127.0.0.1:3000`), instalar Tailwind CSS + `lucide-react` (`ADR-013`) ou iniciar os testes técnicos da PoC (`agy` via ACP em Docker).
