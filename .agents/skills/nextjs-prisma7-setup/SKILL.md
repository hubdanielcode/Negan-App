---
name: nextjs-prisma7-setup
description: >-
  Configura ou repara o Prisma 7 com o adaptador pg (Postgres no Supabase) no projeto Next.js App Router do Negan.
  Use ao adicionar o Prisma ao Negan, editar next.config.ts ou prisma.config.ts, ou quando o dev server
  lançar "__webpack_modules__[moduleId] is not a function", "Cannot find module @/prisma/generated/prisma/client"
  ou erros de conexão com o Prisma.
---

# Configuração Next.js + Prisma 7 + Supabase (Negan)

O Prisma 7 difere das versões anteriores: a URL de conexão fica em `prisma.config.ts` (não no `schema.prisma`),
o client é gerado dentro da árvore de código-fonte e um driver adapter é obrigatório.

> **Regra do Negan (`GEMINI.md`, seção 3):** Antes de instalar qualquer pacote npm novo (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, etc.), informe ao usuário as versões exatas e licenças e aguarde confirmação.

## Passos

1. Instale as dependências com versões exatas fixadas (após aprovação do usuário):
   `@prisma/client`, `@prisma/adapter-pg`, `pg` (e `prisma`, `@types/pg` em `devDependencies`).
2. Crie `src/prisma/schema.prisma` sem `url` no `datasource`:
   ```prisma
   generator client {
     provider = "prisma-client"
     output   = "./generated/prisma"
   }
   datasource db {
     provider = "postgresql"
   }
   ```
3. Copie [prisma.config.ts](./assets/prisma.config.ts.template) para a raiz do projeto como `prisma.config.ts`.
4. Crie o singleton do Prisma em `src/shared/database/prisma.ts` com `import "server-only";` no topo, baseado em [prisma.ts](./assets/prisma.ts.template). Nunca instancie `PrismaClient` por requisição (`Regra 03`) e nunca importe o Prisma em Client Components ou em `src/proxy.ts` (`Regra 01`).
5. Mescle `serverExternalPackages` de [next.config.ts](./assets/next.config.ts.template) no `next.config.ts`, preservando os cabeçalhos de CSP e `frame-ancestors 'none'` do Negan (`Regra 01`).
6. Configure o `.env` (nunca leia, imprima ou comite) e espelhe placeholders no `.env.example`:
   - `DATABASE_URL`: Transaction Pooler do Supabase, porta `6543`, com `?pgbouncer=true&connection_limit=1`.
   - `DIRECT_URL`: Session Pooler do Supabase, porta `5432` (usado para migrações em redes IPv4).
7. Adicione `/src/prisma/generated/prisma` ao `.gitignore` e mantenha `"build": "prisma generate && next build"` no `package.json`.
8. Execute `npx prisma generate` e pergunte ao usuário antes de rodar migrações contra o Supabase.

## Verificação

- `npm run typecheck` e `npm test` passam.
- `next.config.ts` preserva CSP e cabeçalhos anti-clickjacking.

## Solução de problemas

Leia [troubleshooting.md](./references/troubleshooting.md) se ocorrerem erros de webpack em runtime, erros de SSL ou "too many connections".

## Proibido

- Nunca colocar `url` no `datasource` do `schema.prisma` (o Prisma 7 rejeita).
- Nunca usar `@supabase/supabase-js`, `@supabase/ssr` ou Supabase Auth. O Supabase é somente o banco PostgreSQL.
- Nunca desabilitar verificação TLS (`rejectUnauthorized: false` é proibido pela `Regra 04`).
- Nunca ler, imprimir ou commitar `.env`.
