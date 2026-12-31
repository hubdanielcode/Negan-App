# ADR-013: Estrutura da UI em src/app e src/components com Tailwind CSS e lucide-react

- **Estado:** Aceita
- **Data:** 31/12/2026

## Contexto

Na organização da interface em Next.js, definiu-se onde posicionar o App Router (`src/app/` vs `src/ui/app/`), o padrão de nomes de arquivos (`kebab-case` segundo o `GEMINI.md`) e a estratégia de estilização e ícones para evoluir as telas com fidelidade às imagens em `public/references/`.

## Decisão

Manter o ponto de entrada único do Next.js App Router em `src/app/` (`layout.tsx`, `page.tsx`, `globals.css`), concentrar os componentes de interface em `src/components/` com nomes em `kebab-case` (`nav-icon.tsx`, `negan-shell.tsx`), usar os assets públicos em `public/logo/` e adotar **Tailwind CSS** para estilização junto com a biblioteca de ícones **`lucide-react`**.

## Consequências

- **Positivas:** padronização visual rápida com utilitários do Tailwind, ícones monocromáticos consistentes com `lucide-react` sem manutenção manual de SVGs e respeito à estrutura `src/components/` e `kebab-case`.
- **Negativas:** adiciona dependências ao `package.json` (exigindo versões exatas fixadas e registro de licenças conforme o `GEMINI.md`).
