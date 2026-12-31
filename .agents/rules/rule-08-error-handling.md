---
name: rule-08-error-handling
description: Contrato { code, cause, action }, falha fechada e tratamento seguro de erros no Negan.
trigger: always_on
---

# Regra 08 - Tratamento de Erros

Antes de concluir qualquer tarefa que crie ou altere `try/catch`, Server Actions, Route Handlers, `error.tsx`, chamadas ao Guard/ACP/Docker ou exibição de erros na UI, verifique as restrições abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para qualquer `try/catch`, `.catch()`, retorno de erro de Action/API, error boundaries, erros do Guard, erros do adaptador ACP e mensagens de erro exibidas ao desenvolvedor.

## O Que Esta Regra Protege

Evita vazamento de segredos, stack traces, caminhos internos ou mensagens brutas do Prisma/ACP na tela, impede falhas silenciosas (como aplicar diff após erro) e garante mensagens claras em PT-BR com próxima ação.

## Relação com Outras Regras

Complementa a **Regra 01** (Guard em falha fechada e logs sem objeto bruto), **Regra 04** (saídas do agente passam pelo Redator) e **Regra 05** (`AUTH_FAILED` único no login).

## Restrições Inegociáveis

### 1. Contrato Padrão `{ code, cause, action }` (`GEMINI.md`, seção 4)

- Todo erro exibido ao usuário segue o formato `{ code, cause, action }` em **PT-BR**, com causa genérica e a próxima ação prática (ex.: verificar Docker, reconectar conta no Vault, tentar novamente).
- Erros esperados (validação Zod, limite atingido, arquivo em conflito, `AGENT_TIMEOUT`, `EDITOR_UNAVAILABLE`) retornam como valores tipados, nunca como exceções não tratadas para o cliente.
- No login, qualquer falha exibe sempre a mesma mensagem genérica (`AUTH_FAILED`).

### 2. Falha Fechada e Sem Falhas Silenciosas

- No **Guard**, qualquer erro, exceção ou dúvida resulta em negação registrada — nunca em aprovação ou fallback permissivo.
- Proibido `catch` vazio ou `.catch(() => {})` que mascare falha de escrita, de cópia ou de encerramento de contêiner.
- Em `try/catch`, tipar o erro como `unknown` (`catch (error: unknown)`). Se contiver `redirect()`/`notFound()` do Next.js, relance antes de tratar.

### 3. Logs Técnicos Seguros

- A camada que trata o erro registra o detalhe técnico apenas no log local com campos seguros: contexto fixo, `name` do erro, `code` (ex.: código Prisma) e status HTTP.
- Nunca passe o objeto `error` bruto para `console.error`, nunca exponha `error.message` de provedor/SQL diretamente na UI e sempre passe textos do agente pelo **Redator**.

## Auditoria Obrigatória

1. Confirme que erros exibidos seguem `{ code, cause, action }` em PT-BR sem detalhes internos.
2. Confirme que nenhum `catch` vazio ou `.catch(() => {})` engole falhas críticas.
3. Confirme que `console.error` nunca recebe o objeto `error` bruto.
4. Confirme que o Guard nega a operação em qualquer exceção.

## Princípio Final

Erro bem tratado protege o projeto real e orienta o desenvolvedor com `{ code, cause, action }` sem nunca vazar dados internos ou mascarar uma falha.
