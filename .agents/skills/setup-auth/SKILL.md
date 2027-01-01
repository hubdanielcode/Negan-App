---
name: setup-auth
description: >-
  Implementa ou depura autenticação no aplicativo Next.js + Electron do Negan com Auth.js (JWT): Google OAuth
  (navegador do sistema via loopback + PKCE), email/senha opcional com bcryptjs, validação de sessionVersion e
  proteção de borda em src/proxy.ts. Use ao implementar ou corrigir login, Google OAuth, definição/troca de senha ou checagem de sessão.
---

# Configuração de Autenticação (Negan — Auth.js JWT + Prisma, sem Supabase Auth)

O Supabase é usado exclusivamente como banco PostgreSQL. A autenticação é feita pelo **Auth.js (estratégia JWT)** seguindo a `ADR-011` e as Regras `01`, `05` e `07`.

| Responsabilidade | Arquivo |
| --- | --- |
| Configuração compatível com borda, provedor Google, callbacks | `src/auth.config.ts` |
| Adaptador Prisma + Credentials (`bcryptjs`) | `src/auth.ts` |
| Proteção de rotas na borda (apenas assinatura e expiração, SEM Prisma) | `src/proxy.ts` |
| Route handler | `src/app/api/auth/[...nextauth]/route.ts` |
| Schemas Zod de autenticação | `src/core/` ou `src/lib/schemas/auth.ts` |
| Modelos Prisma | `User` (com `sessionVersion`, `passwordHash` anulável), `Account` |

## Passos

1. **Modelos Prisma:** adicione `User` (incluindo `sessionVersion Int @default(1)` e `passwordHash String?`) e `Account`. Adicione o lockdown de RLS (`ENABLE ROW LEVEL SECURITY` + `REVOKE ALL ... FROM anon, authenticated`).
2. **Cookies e JWT (`Regra 05`):**
   - Os cookies devem usar `httpOnly: true`, `secure: true`, `sameSite: "lax"`, `path: "/"`.
   - Defina `maxAge` explícito no JWT (nunca expiração infinita).
   - Propague `user.id` e `sessionVersion` nos callbacks `jwt` e `session`.
   - Toda checagem de sessão em runtime Node.js deve comparar o `sessionVersion` do JWT com `User.sessionVersion` no Prisma. Incremente `sessionVersion` ao trocar senha ou ao "sair de todas as sessões".
   - `src/proxy.ts` deve validar apenas assinatura e expiração do JWT — nunca importe nem chame o Prisma lá.
3. **Google OAuth (`ADR-011`):**
   - No Electron, abra o Google OAuth obrigatoriamente pelo **navegador do sistema (loopback `127.0.0.1` + PKCE `S256`)**, nunca em webview embutida.
   - A vinculação de conta por email exige `email_verified === true` retornado pelo provedor.
4. **Regras de senha (`Regra 07`):**
   - Use `bcryptjs` assíncrono (`bcrypt.hash` / `bcrypt.compare`) com `BCRYPT_COST = 12` (nunca `hashSync` / `compareSync`).
   - Ao definir ou trocar senha: mínimo de **12 caracteres** e máximo de **72 bytes UTF-8** (`new TextEncoder().encode(val).length <= 72`), sem `trim()` nem truncamento silencioso.
   - No login: nunca revele se o email existe — execute um `bcrypt.compare` dummy quando o usuário não existir e retorne sempre o erro único `AUTH_FAILED`.
5. **Tokens (`Regra 07`):** gere tokens aleatórios exclusivamente com `globalThis.crypto.getRandomValues` (nunca `Math.random` ou `crypto.randomBytes`). Persista apenas o digest SHA-256 (`tokenHash`).
6. **Verificação:** execute `npm run typecheck` e `npm test` (incluindo testes unitários no Vitest cobrindo limites de senha: 11 chars falha, 12 passa, >72 bytes falha).

## Proibido

- Nunca usar `@supabase/supabase-js`, `@supabase/ssr` ou Supabase Auth.
- Nunca importar `@/auth` (Prisma) dentro de `src/proxy.ts`.
- Nunca guardar tokens em texto puro, senhas sem hash ou vazar a causa da falha no login.
