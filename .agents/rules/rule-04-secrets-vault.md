---
name: rule-04-secrets-vault
description: Gestão de segredos, Windows Credential Manager (VaultPort), Redator e proteção contra vazamentos.
trigger: always_on
---

# Regra 04 - Cofre de Segredos

Antes de concluir qualquer tarefa que toque credenciais, variáveis de ambiente, `.env*`, `VaultPort`, **Redator**, logs ou cópia de trabalho do contêiner, verifique a implementação contra as restrições abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para qualquer código ou configuração que manipule `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, sessão do agente (`agy`), `VaultPort`, `Redator`, `.env*`, logs ou cópia de arquivos para o contêiner Docker.

## O Que Esta Regra Protege

- **Credenciais de infraestrutura e agente:** sessão do `agy`, `DATABASE_URL`, segredos OAuth e `AUTH_SECRET`.
- **Código e dados sensíveis do projeto local:** `.env*`, chaves privadas (`*.pem`, `*.key`) e segredos acidentais em saídas de comando ou respostas do agente.

## Relação com Outras Regras

Complementa a **Regra 01** (que proíbe segredos no frontend) e as **Regras 05 e 07** (sessões e higiene de senhas).

## Restrições Inegociáveis

### 1. Segredos Fora do Repositório e do Contêiner

- Nunca grave segredos reais em código, testes, fixtures, logs, commits ou documentação.
- `.gitignore` deve ignorar `.env*` (exceto `.env.example` com placeholders).
- O agente de desenvolvimento nunca deve ler, imprimir ou colar o conteúdo de `.env*` reais.
- Arquivos sensíveis (`.env`, `.env.*`, `*.pem`, `*.key`, lista configurável do `RF20`) devem ser excluídos da cópia de trabalho do contêiner Docker, salvo autorização explícita do desenvolvedor.

### 2. Cofre Nativo (`VaultPort`) e Configuração Centralizada

- Credenciais recuperáveis (`agy`, `DATABASE_URL`, eventuais chaves de provedor) ficam exclusivamente no **Windows Credential Manager** via `VaultPort`, nunca em texto puro no disco ou no banco.
- Variáveis de ambiente lidas no servidor devem ser validadas com **Zod** na inicialização, sem fallbacks inseguros (`?? "dev-secret"`).

### 3. Redator Obrigatório e Logs Limpos

- Todo texto vindo do agente (respostas, eventos ACP, saídas de comando, diffs/resumos salvos no histórico) passa pelo **Redator** antes de ser gravado, logado ou exibido.
- Nunca registre em log ou retorne em erro: senhas, hashes bcrypt, cookies, tokens, `DATABASE_URL`, `AUTH_SECRET` ou objetos de exceção brutos.

### 4. TLS Verificado

- Conexões ao PostgreSQL no Supabase e provedores OAuth usam TLS com verificação de certificado; nunca use `rejectUnauthorized: false` ou `NODE_TLS_REJECT_UNAUTHORIZED=0`.

## Auditoria Obrigatória

1. Confirme que nenhum segredo está hardcoded ou em `.env*` versionado.
2. Confirme que credenciais recuperáveis passam pelo `VaultPort` (Credential Manager).
3. Confirme que toda saída do agente passa pelo **Redator** e que arquivos sensíveis ficam fora da cópia do contêiner.
4. Confirme que nenhum log ou resposta de erro expõe segredos ou objetos brutos.

## Princípio Final

Um segredo exposto uma vez em código, log ou contêiner deve ser tratado como comprometido. Mantenha credenciais no Cofre, exclua sensíveis da cópia e passe toda saída do agente pelo Redator.
