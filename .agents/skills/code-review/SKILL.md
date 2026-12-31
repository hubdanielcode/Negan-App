---
name: code-review
description: >-
  Aciona um subagente revisor independente (somente leitura) para auditar alterações de código contra as Regras 01–10 e o GEMINI.md antes de concluir a tarefa ou fazer commit. Use quando o usuário pedir "code-review", "revise o código", ou após implementar funcionalidades/refatorações relevantes em src/.
---

# Code Review (Maker / Checker)

## Objetivo

Garantir que toda alteração relevante em `src/` seja auditada por um **segundo agente independente em contexto limpo**, sem viés de quem escreveu o código.

## Fluxo obrigatório

1. **Coletar contexto local:**
   - Execute `git status -s` e `git diff` (e `git diff --staged` se houver algo staged) para listar exatamente os arquivos criados ou alterados.
   - Rode `npm run typecheck` (e `npm test` quando houver suíte configurada) e guarde o resultado real.
2. **Disparar o subagente revisor independente:**
   - Use `invoke_subagent` com `TypeName: "research"` (somente leitura) e `Role: "Code Reviewer"`, ou defina um subagente revisor somente leitura com `define_subagent`.
   - Passe no `Prompt`:
     - A lista de arquivos alterados e o resumo do pedido original (`RFxx` se aplicável).
     - Os resultados de `typecheck`/`test`.
     - A instrução de auditar os arquivos alterados contra as regras em `.agents/rules/rule-01` a `rule-10` e `GEMINI.md`.
3. **Checklist do subagente revisor:**
   - **Regra 01 e 04 (Segurança e Segredos):** sem segredos/tokens/`DATABASE_URL` no cliente, `server-only` respeitado, Zod nas entradas, `auth()` + `session.user.id` nas queries, Guard em falha fechada, Redator nas saídas do agente.
   - **Regra 02 (Tamanho e Nomes):** nenhum arquivo em `src/` acima de **500 linhas**; arquivos em `kebab-case`, tipos/componentes em `PascalCase`.
   - **Regra 03 (Assincronismo):** sem `*Sync` bloqueantes, sem promises soltas, timeouts e limpeza em `finally`.
   - **Regra 05 e 06 (Sessão e Arquitetura):** `src/proxy.ts` sem Prisma, `presentation -> application -> domain`, pontos de entrada finos.
   - **Regra 07 e 08 (Credenciais e Erros):** `bcryptjs` custo 12, `crypto.getRandomValues`, `{ code, cause, action }` em PT-BR, nenhum `console.error` com objeto bruto.
   - **Regra 09 (Testes):** cobertura Vitest para regras críticas (Guard, limites, custo, hash, sensíveis, Redator).
4. **Decisão:**
   - Se o subagente retornar **Bloqueios**, corrija todos eles e rode `npm run typecheck` (e `npm test`) novamente antes de responder ao usuário.
   - Se o subagente retornar **`APROVADO`**, apresente o resultado real da revisão e das verificações ao usuário.

## Proibido

- Nunca pular o subagente revisor declarando "eu mesmo já revisei".
- Nunca aprovar se `npm run typecheck` falhar ou algum arquivo em `src/` passar de 500 linhas.
