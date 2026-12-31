# Changelog — Negan

Registro cronológico (mais recente no topo) das alterações do projeto para retomada rápida de contexto.

## Índice Rápido

| Data/Hora (UTC-3) | Tipo | Escopo | Resumo | Status |
| :--- | :--- | :--- | :--- | :--- |
| 31/12/2026 15:08 | `feat` | `ui,docs` | Interface Negan em Next.js, ADRs (0001-0013) e docs de arquitetura | Concluído |

---

## Histórico de Alterações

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
