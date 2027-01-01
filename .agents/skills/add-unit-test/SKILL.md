---
name: add-unit-test
description: >-
  Escreve testes unitários para o Negan com Vitest. Use ao adicionar testes para Guard, Redator, limites, custo, schemas Zod, helpers de hash/senha ou correções de bugs.
---

# Adicionar Teste Unitário (Negan)

Siga a `.agents/rules/rule-09-test-first.md` e o `GEMINI.md` (seções 3 e 6). O runner oficial de testes é o **Vitest** (`vitest run`). Nunca instale Jest, Mocha ou Chai.

1. Estenda o arquivo em `src/modules/<contexto>/__tests__/` (ou `src/shared/__tests__/`) que cobre o módulo, ou crie `<módulo>.test.ts` lá.
2. Mantenha os testes unitários puros e determinísticos: use fakes/mocks das `Ports` (`FilePort`, `StoragePort`, `VaultPort`, etc.) e passe relógio/valores aleatórios por argumento. Nunca acesse o banco real do Supabase, Docker, rede externa ou segredos do `.env`.
3. Cubra caminho feliz, limites de borda (ex.: 11 vs 12 caracteres e >72 bytes UTF-8 na senha; limites de tokens, iterações e tempo), entrada inválida (Zod) e caminhos de falha fechada (links simbólicos, traversal de caminho, divergência de hash, exceções).
4. Execute `npm run typecheck` e `npm test` e informe o resultado real.
