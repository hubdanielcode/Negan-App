# Módulo `auth`

Responsável pelas políticas de senha, hash assíncrono (`bcryptjs` custo 12), validação de redirecionamento e tokens seguros (`RF21`, `RF22`, `ADR-011`).

## Estrutura

- `domain/`: política de senha (12 caracteres / 72 bytes UTF-8), validação de redirect relativo e geração de tokens com `crypto.getRandomValues` (`password-policy.ts`).
- `application/`: hashing e comparação em tempo constante com `bcryptjs` assíncrono (`password-service.ts`).
- `presentation/`: schemas Zod de login e definição de senha (`auth-schemas.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- Toda falha de autenticação retorna a mensagem genérica única `AUTH_FAILED` (`Regra 05`).
- Troca/definição de senha incrementa `User.sessionVersion` para invalidar JWTs antigos.
