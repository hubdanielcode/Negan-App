---
name: rule-05-session-hardening
description: Endurecimento de sessão Auth.js (JWT), cookies, src/proxy.ts e vinculação de contas no Negan.
trigger: always_on
---

# Regra 05 - Endurecimento de Sessão

Antes de concluir qualquer tarefa que crie ou altere cookies, Auth.js (`src/auth.ts`, `src/auth.config.ts`), `src/proxy.ts`, login, logout, troca de senha, vinculação de contas ou redirecionamentos pós-login, verifique todas as restrições abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para qualquer fluxo de autenticação, sessão, `src/proxy.ts`, cookies ou vinculação Google OAuth + email/senha (`ADR-011`).

## O Que Esta Regra Protege

Protege a conta pessoal do desenvolvedor (e o acesso ao histórico sincronizado nos dois computadores) contra roubo de sessão via XSS, CSRF, open redirect, fixação de sessão, uso de tokens antigos após troca de senha e sequestro via vinculação insegura de contas.

## Relação com Outras Regras

Complementa a **Regra 01** (Auth.js exclusivo, sem Supabase Auth) e a **Regra 07** (higiene de senhas `bcryptjs`).

## Restrições Inegociáveis

### 1. Cookies Sempre Protegidos

- Todos os cookies de autenticação usam `httpOnly: true`, `secure: true` e `sameSite: "lax"`, com `path: "/"` explícito e sem `domain` aberto.
- Nunca torne `secure` condicional a `NODE_ENV` e nunca guarde tokens de sessão em `localStorage` ou `sessionStorage`.

### 2. Expiração e `sessionVersion`

- Defina tempos explícitos de expiração da sessão no JWT; não deixe expiração infinita.
- Toda verificação de sessão em runtime Node.js deve comparar o `sessionVersion` do JWT com `User.sessionVersion` no banco.
- Troca de senha, redefinição ou "sair de todas as sessões" incrementam `User.sessionVersion`, invalidando JWTs antigos.
- O `src/proxy.ts` valida apenas assinatura e expiração do JWT — **nunca** executa queries Prisma.

### 3. Google OAuth via Navegador do Sistema + Vinculação Segura (`ADR-011`)

- O login com Google no Electron usa obrigatoriamente o **navegador do sistema (loopback com PKCE)**, nunca webview embutida.
- Na vinculação entre conta Google e email/senha pelo mesmo email (`ADR-011`), exija que o email esteja **verificado** (`email_verified === true`) pelo provedor antes de vincular a uma conta existente, evitando sequestro por cadastro prévio não verificado.

### 4. Logout, Redirects e Respostas Genéricas

- Logout deve ser uma ação `POST` (Server Action) que limpa todos os cookies de autenticação no servidor; nunca um link `GET`.
- Redirecionamentos pós-login aceitam apenas caminhos relativos da mesma origem (`/`), rejeitando URLs absolutas ou `//`.
- Falhas de autenticação exibem sempre a mesma mensagem única (`AUTH_FAILED`), com comparação dummy de `bcrypt.compare` quando o usuário não existir para evitar enumeração por tempo de resposta.

## Auditoria Obrigatória

1. Confirme `httpOnly`, `secure` e `sameSite: "lax"` nos cookies.
2. Confirme que `src/proxy.ts` não importa nem consulta o Prisma.
3. Confirme que `sessionVersion` é validado no runtime Node.js e incrementado em troca de senha.
4. Confirme vinculação de contas somente com email verificado e mensagem única `AUTH_FAILED`.

## Princípio Final

Cookies ilegíveis por script, tokens revogáveis por `sessionVersion` e vinculação segura mantêm a sessão protegida mesmo entre múltiplos computadores.
