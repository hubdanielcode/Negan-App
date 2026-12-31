---
name: rule-01-security-isolation
description: Fronteiras obrigatórias de segurança, isolamento e auditoria para o Negan.
trigger: always_on
---

# Regra 01 - Isolamento de Segurança

Antes de concluir qualquer tarefa que crie ou altere código, verifique toda a implementação contra cada restrição aplicável abaixo.

## Quando Esta Regra Se Aplica

Esta regra está sempre ativa. Ela se aplica a qualquer tarefa que crie, modifique ou afete componentes, Server Actions, rotas de API, páginas e layouts que leem dados, autenticação, autorização, `src/proxy.ts`, `next.config.ts`, schema do Prisma, queries de banco de dados, migrações, arquivos SQL de RLS, processos do Electron (`Main`, `Preload`, `UtilityProcess`, `WebContentsView`), o **Guard**, o **Redator**, o **Cofre (`VaultPort`)** ou a execução em contêiner Docker — mesmo quando o pedido não mencionar segurança explicitamente.

Nomes usados nos exemplos (`db`, `getSession`, `ownerId`) são ilustrativos. Quando o projeto já possuir o equivalente (por exemplo `prisma`, `auth()` do Auth.js com `session.user.id` e `userId` como coluna de propriedade), use a implementação existente. Nunca crie wrappers duplicados e nunca renomeie código existente apenas para imitar exemplos.

Esta regra estabelece fronteiras obrigatórias de segurança para a stack do **Negan**:

- Electron (Windows) + `openvscode-server` isolado
- Next.js + TypeScript (`strict: true`)
- Prisma ORM + PostgreSQL no Supabase (exclusivamente como banco)
- Auth.js com estratégia de sessão JWT
- Zod para validação de entrada
- Bcrypt (`bcryptjs`) para hash e comparação de senha opcional
- Windows Credential Manager (`VaultPort`) para credenciais recuperáveis
- Contêiner Docker endurecido por execução

A segurança nunca deve ser enfraquecida para fazer uma funcionalidade funcionar. Se uma implementação conflitar com esta regra, corrija a implementação em vez de contornar a restrição.

## O Que Esta Regra Protege

O Negan manipula código-fonte local do desenvolvedor, credenciais de sessão do agente (`agy`), credenciais de banco (`DATABASE_URL`) e histórico sincronizado entre computadores. Esta regra protege o aplicativo contra três famílias de falha:

- **Exposição de segredos e código de servidor:** um segredo, hash de senha, token do agente ou módulo `server-only` chegando ao bundle do navegador, a props serializadas, a logs ou à cópia do contêiner.
- **Execução e escrita indevida no projeto real ou no host:** alterações propostas pelo agente entrando no projeto sem passar pelo **Guard** (falha fechada), links simbólicos, traversal de caminho, ou leitura de arquivos sensíveis (`.env`, chaves, certificados).
- **Abuso e vazamento nas bordas:** requisições cross-site, clickjacking, exposição de servidor local fora de `127.0.0.1`, força bruta no login e vazamento de dados sensíveis em logs ou mensagens de erro.

### Mapa de Fronteiras de Confiança

| Fronteira | Onde vive | Proteção obrigatória |
| --- | --- | --- |
| Navegador / Renderer | `src/components/`, props serializadas | Zero segredos. Apenas os campos que a UI precisa, via `select` explícito e DTOs. |
| Pontos de entrada | Server Actions, `src/app/api/`, páginas e layouts | Sessão, rate limit, Zod e propriedade na query, nessa ordem (Restrição 8). |
| Proxy de borda (`src/proxy.ts`) | `src/proxy.ts` | Apenas assinatura e expiração de JWT. Nunca Prisma. |
| Módulos de servidor | `src/core/`, `src/guard/`, `src/redactor/`, `src/lib/` | `server-only`, recebem `userId` do ponto de entrada, nunca confiam no cliente. |
| Banco de dados | PostgreSQL no Supabase via Prisma | RLS ativado e `anon`/`authenticated` revogados em todas as tabelas. |
| Electron & Editor Host | Processo Main, `WebContentsView`, `openvscode-server` | `127.0.0.1`, porta aleatória, token por sessão, `contextIsolation` ligado, sem `nodeIntegration`. |
| Contêiner do agente | `SandboxPort` (Docker) + adaptador ACP | Usuário não-root, `--cap-drop=ALL`, `no-new-privileges`, raiz somente leitura, sem pasta real. |

## Restrições Inegociáveis

### 1. Sem Segredos no Frontend

- Nunca exponha `DATABASE_URL`, `DIRECT_URL`, segredo do Auth.js, credenciais do agente (`agy`), chaves de API ou chaves de criptografia em Client Components (`"use client"`) ou variáveis `NEXT_PUBLIC_`.
- Segredos recuperáveis existem apenas no Cofre (`VaultPort`) e em código exclusivamente de servidor.
- Nunca retorne segredos em respostas de API, resultados de Server Actions, props serializadas, `localStorage` ou configurações acessíveis pelo cliente.
- Nunca exponha `passwordHash`, tokens internos de sessão ou blobs cifrados para o frontend.

### 2. Impor Fronteiras `server-only`

- Módulos exclusivos de servidor (client Prisma, helpers de criptografia, Cofre, Guard, Redator e adaptadores de sistema) devem incluir `import "server-only";` quando importáveis pelo Next.js, garantindo falha no build caso entrem no bundle do cliente.
- Nunca importe módulos `server-only` em Client Components, nem indiretamente.
- Mantenha a lógica de negócio e segurança no servidor separada da camada de apresentação (`src/components/`).

### 3. Sem Registros Brutos do Banco para Client Components

- Nunca passe registros completos do Prisma de Server Components para Client Components.
- Selecione e envie apenas os campos estritamente necessários para a UI.
- Use `select` explícito no Prisma em vez de buscar objetos inteiros.
- Trate toda prop serializada como publicamente acessível no navegador.
- Converta registros em DTO antes de cruzar para o cliente e nunca use `include: { user: true }` onde `passwordHash` possa trafegar junto.

### 4. Prisma Apenas no Servidor

- O Prisma nunca deve ser importado em Client Components.
- Todas as leituras e gravações ocorrem apenas em Server Components, Server Actions, Route Handlers ou módulos `server-only`.
- Nunca execute queries Prisma dentro de `src/proxy.ts` (borda).
- Nunca confie em registros ou decisões de autorização enviados pelo frontend.

### 5. Supabase é Apenas um Banco PostgreSQL

- Nunca instale ou use `@supabase/supabase-js`, `@supabase/ssr`, Supabase Data API, PostgREST, Storage, Realtime ou qualquer outro serviço Supabase.
- Nunca adicione `SUPABASE_URL`, chaves `anon` ou `service_role`.
- Acesse o PostgreSQL exclusivamente via Prisma (`DATABASE_URL` pelo pooler; `DIRECT_URL` apenas para migrações).

### 6. Nunca Usar Supabase Auth

- A identidade vem exclusivamente do **Auth.js** (estratégia JWT).
- Nunca use `supabase.auth`, sessões do Supabase ou `auth.uid()` em políticas SQL.
- Nunca crie sistemas paralelos de autenticação ou gerencie cookies de sessão manualmente fora do Auth.js.

### 7. RLS Lockdown Deve Permanecer Intacto

- Toda tabela no PostgreSQL deve ter Row-Level Security (RLS) ativado.
- Todos os privilégios devem permanecer revogados para `anon` e `authenticated`.
- Toda nova tabela deve ser adicionada ao arquivo SQL de lockdown com RLS ativado e acessos revogados.
- Nunca crie políticas ou permissões que abram tabelas para essas roles.

### 8. Escritas Sempre Validadas no Servidor

Toda operação que altera estado deve passar por Server Action ou API Route que:

1. Verifica a autenticação primeiro.
2. Valida toda entrada externa com **Zod**.
3. Deriva `userId` exclusivamente da sessão verificada no servidor.
4. Impõe propriedade do recurso diretamente na query do banco.
5. Executa apenas a operação explicitamente autorizada.
6. Retorna resposta segura sem expor detalhes internos.

Nunca confie em `userId`, `ownerId`, flags de permissão ou caminhos enviados pelo cliente sem validação.

### 9. Cabeçalhos de Segurança (CSP e Anti-Clickjacking)

- Toda rota do Next.js deve enviar Content Security Policy (CSP) e cabeçalhos Anti-Clickjacking (`frame-ancestors 'none'` e `X-Frame-Options: DENY`) configurados em `next.config.ts` (`headers()`).
- Nunca enfraqueça a CSP com wildcards (`*` ou `unsafe-eval`) para fazer uma tela funcionar.
- O `openvscode-server` roda em `WebContentsView` separada no Electron, nunca em `iframe` dentro da página Next.js.

### 10. Prevenção de IDOR e Propriedade de Recursos

- Nunca assuma que conhecer o ID de uma execução, projeto ou log dá permissão para acessá-lo.
- Imponha `where: { id, userId: authenticatedUserId }` em todas as leituras, atualizações e remoções no Prisma.
- Para escritas em lote ou atualização segura, prefira `updateMany` / `deleteMany` com `id` e `userId` no `where`, ou `findFirst` validado antes da escrita.

### 11. Proteção CSRF

- Use as proteções nativas do Next.js e Auth.js para mutações autenticadas.
- Configure cookies de sessão com `httpOnly: true`, `secure: true` e `sameSite: "lax"`.
- Nunca use requisições `GET` para ações que alteram estado.

### 12. Rate Limiting e Prevenção de Abuso

- Aplique rate limiting e bloqueio temporário em tentativas de login (email/senha), troca de senha e rotas sensíveis.
- Retorne HTTP `429 Too Many Requests` quando o limite for excedido e aplique limites de payload e timeout nas execuções.

### 13. Logs Seguros, Redator e Tratamento de Erros

Nunca grave em log nem retorne ao frontend:

- Senhas, hashes bcrypt, tokens de sessão, cookies, chaves de API, `DATABASE_URL` ou segredos do usuário.
- Stack traces internos, erros brutos do Prisma/SQL ou objetos de exceção completos (`console.error("contexto", error)` é proibido — registre apenas `name`, `code` e contexto fixo).
- Todo texto vindo do agente passa obrigatoriamente pelo **Redator** antes de ser gravado, logado ou exibido (sempre como texto puro).
- Todo erro exibido ao usuário segue o formato `{ code, cause, action }` em PT-BR com causa genérica (e no login, sempre a mesma mensagem única `AUTH_FAILED`).

### 14. Proteção contra Mass Assignment

- Nunca passe `req.json()` ou `...parsed.data` diretamente em `prisma.*.create` ou `update`.
- Valide com Zod e mapeie explicitamente apenas os campos permitidos.
- Nunca permita que o cliente altere `userId`, `sessionVersion`, `passwordHash` ou relacionamentos sem verificação explícita.

### 15. Guard e Isolamento do Ambiente Local

- Toda escrita no projeto real passa pelo **Guard** em modo de **falha fechada** (erro ou dúvida = negação registrada).
- Recuse links simbólicos e caminhos fora da pasta do projeto.
- Exclua arquivos sensíveis (`.env`, `*.pem`, `*.key`, etc.) da cópia de trabalho do contêiner.
- Servidores locais (Next.js e `openvscode-server`) escutam apenas em `127.0.0.1`, porta aleatória, com token ou sessão.
- Electron com `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` e `setWindowOpenHandler` negando novas janelas.

## Padrões de Autenticação

- Autenticação exclusiva via **Auth.js (JWT)** com Google OAuth (loopback + PKCE no navegador do sistema) e email/senha (hash `bcryptjs`) com vinculação de contas pelo email (`ADR-011`).
- Toda verificação de sessão em runtime Node.js deve validar `sessionVersion` do JWT contra `User.sessionVersion` no banco; troca de senha ou revogação incrementa `sessionVersion`.
- Nunca realizar queries de sessão dentro de `src/proxy.ts`.

## Auditoria de Segurança Obrigatória

Antes de concluir qualquer tarefa sensível à segurança, verifique:

1. Nenhum módulo `server-only`, segredo ou `DATABASE_URL` entra no bundle do cliente.
2. Toda leitura/escrita protegida autentica via `auth()`, valida com Zod e filtra por `session.user.id` no Prisma.
3. Nenhum `console.error` registra o objeto de erro bruto; saídas do agente passam pelo Redator.
4. Nenhuma mutação usa spread (`...input`) no Prisma.
5. `next.config.ts` preserva CSP e `frame-ancestors 'none'`.
6. Arquivos de código/estilo em `src/` respeitam o limite de 500 linhas.
7. `npm run typecheck` e os testes aplicáveis (`npm test` quando configurados) passam sem erros.

## Princípio Final de Segurança

A segurança é um requisito arquitetural obrigatório, não um detalhe opcional. **Nunca sacrifique segurança por conveniência, velocidade de implementação ou funcionalidade.** Quando um pedido conflitar com estas restrições, explique o conflito e implemente a alternativa segura sem contornar as fronteiras definidas.
