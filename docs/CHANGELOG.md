# Changelog — Negan

Registro cronológico (mais recente no topo) das alterações do projeto para retomada rápida de contexto.

## Índice Rápido

| Data/Hora (UTC-3) | Tipo | Escopo | Resumo | Status |
| :--- | :--- | :--- | :--- | :--- |
| 31/12/2026 19:51 | `skill` | `code-review` | Criação da skill `code-review` com subagente revisor independente (Regras 01–10) | Concluído |
| 31/12/2026 17:18 | `feat` | `ui,deps` | Aplicação de Tailwind CSS `4.3.5` e `lucide-react` `1.98.0` (ADR-013) | Concluído |
| 31/12/2026 16:28 | `docs` | `rules` | Criação das regras `03` a `10` em PT-BR adaptadas à stack do Negan | Concluído |
| 31/12/2026 16:20 | `docs` | `rules` | Padronização de `rule-01` (`src/proxy.ts`) e `rule-02` (limite e exceções) em PT-BR | Concluído |
| 31/12/2026 16:02 | `refactor` | `components,rules` | Rule 01 de segurança em PT-BR, `src/types/ui.ts` e `src/components/` por domínio | Concluído |
| 31/12/2026 15:52 | `refactor` | `ui,rules` | Modularização de `negan-shell.tsx` e `globals.css` (< 500 linhas) + rule `file-size-limit` | Concluído |
| 31/12/2026 15:08 | `feat` | `ui,docs` | Interface Negan em Next.js, ADRs (0001-0013) e docs de arquitetura | Concluído |

---

## Histórico de Alterações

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
