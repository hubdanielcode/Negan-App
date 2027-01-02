# Módulo `auth`

Responsável pelas políticas de senha, hash assíncrono (`bcryptjs` custo 12), fluxo Google OAuth via loopback + PKCE, validação de redirecionamento e tokens seguros (`RF21`, `RF22`, `ADR-011`).

## Quem consome este módulo

- Interface de autenticação (`src/components/auth/login-screen.tsx` e `negan-shell.tsx`) via Server Actions em `presentation/actions/`.
- Configuração do Auth.js (`src/auth.ts`) e rotas de OAuth (`src/app/api/auth/google-start`, `google-callback`).

## Estrutura

- `domain/`: política de senha (12 caracteres / 72 bytes UTF-8), redirect relativo seguro e tokens com `crypto.getRandomValues` (`password-policy.ts`, `google-loopback-handoff.ts`).
- `application/`: hashing/comparação em tempo constante (`password-service.ts`) e troca de código PKCE (`google-loopback-service.ts`).
- `infrastructure/database/`: persistência e vinculação segura de conta Google no Prisma (`prisma-google-loopback-db.ts`).
- `presentation/actions/`: Server Actions individuais (`login-with-credentials-action.ts`, `login-with-google-action.ts`, `complete-google-loopback-action.ts`, `logout-action.ts`).
- `presentation/validations/`: schemas Zod individuais (`login-credentials-schema.ts`, `set-password-schema.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- Toda falha de autenticação retorna a mensagem genérica única `AUTH_FAILED` (`Regra 05`).
- Troca/definição de senha incrementa `User.sessionVersion` para invalidar JWTs antigos.
