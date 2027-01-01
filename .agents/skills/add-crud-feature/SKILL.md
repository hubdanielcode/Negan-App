---
name: add-crud-feature
description: >-
  Adiciona uma funcionalidade com persistência por usuário no app Next.js do Negan: modelo Prisma, lockdown RLS, Port/Adapter, schema Zod, Server Action, componente de UI e testes no Vitest. Use ao adicionar ou estender entidades persistidas (projetos, execuções, configurações).
---

# Adicionar Funcionalidade Persistida (Negan)

Siga o `GEMINI.md` e as Regras `01`, `02`, `06`, `08`, `09`. Confira a seção 9 do `GEMINI.md` antes de criar qualquer coisa — não construa recursos fora de escopo (SaaS, multiusuário, etc.).

## Passos

1. **Modelo e RLS (`Regra 01`):**
   - Adicione o modelo no Prisma com relação `userId` (`onDelete: Cascade`), `@@index([userId, ...])` e `@@map("snake_plural")`.
   - Adicione `ENABLE ROW LEVEL SECURITY` e `REVOKE ALL ... FROM anon, authenticated` no arquivo SQL de lockdown.
   - Execute `npx prisma generate` (pergunte ao usuário antes de rodar migrações no banco).
2. **Módulo em `src/modules/<contexto>/` (`Regra 06`):**
   - `domain/`: regras puras e schemas Zod de domínio.
   - `application/`: casos de uso consumindo `src/shared/ports/`.
   - `infrastructure/`: acesso ao banco via Prisma com `import "server-only";`, `select` explícito e `where: { id, userId }` em toda leitura, atualização ou remoção (sem spread `...input`).
   - `presentation/`: schemas de entrada Zod (`presentation/schemas/`).
3. **Validação e Erros (`Regras 01 e 08`):**
   - Valide toda entrada externa com **Zod** (`src/modules/<contexto>/presentation/schemas/` ou `src/shared/`).
   - Retorne erros no contrato `{ code, cause, action }` em PT-BR (`src/shared/errors.ts`), sem vazar erros brutos do Prisma/SQL nem usar `console.error("...", error)`.
4. **Pontos de Entrada Finos (`Regras 01 e 06`):**
   - Server Actions e Route Handlers apenas: autenticam (`auth()`), aplicam rate limit se sensível, validam com Zod, derivam `userId` de `session.user.id`, delegam para o Core/Port e devolvem um DTO seguro.
5. **Interface (`Regra 02`):**
   - Coloque Client Components em `src/components/<domínio>/` (arquivos em `kebab-case`, componentes em `PascalCase`, máximo de **500 linhas** por arquivo).
   - Nunca passe registros brutos do Prisma ou segredos para Client Components.
6. **Testes (`Regra 09`):**
   - Adicione testes unitários no Vitest (`src/modules/<contexto>/__tests__/*.test.ts`) cobrindo schemas Zod, bordas e caminhos de autorização/erro usando Ports fake.
7. **Verificação:**
   - Execute `powershell -NoProfile -File .agents\skills\pre-commit-check\scripts\pre-commit-check.ps1` e atualize `docs/CHANGELOG.md`.

## Proibido

- Nunca consultar ou alterar registros sem filtrar por `userId`, nem confiar em `userId` enviado pelo cliente.
- Nunca colocar regras de negócio ou queries Prisma em `src/components/` ou `src/proxy.ts`.
- Nunca instalar dependências sem avisar versão exata e licença ao usuário antes (`GEMINI.md`, seção 3).
