---
name: rule-07-credentials-hygiene
description: Higiene de senhas com bcryptjs (custo 12, 12 chars / 72 bytes) e geração de tokens com crypto.getRandomValues.
trigger: always_on
---

# Regra 07 - Higiene de Credenciais

Antes de concluir qualquer tarefa que valide, gere hash, compare ou armazene senhas de usuário ou tokens de uso único, verifique a implementação contra as restrições abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para schemas de login/cadastro/troca de senha (`Zod`), `bcryptjs`, `User.passwordHash` e qualquer geração de token seguro (`crypto.getRandomValues`).

## O Que Esta Regra Protege

Protege a senha opcional de login do Negan contra quebra offline, senhas fracas e truncamento silencioso acima de 72 bytes do bcrypt, e garante entropia criptográfica em tokens aleatórios.

## Relação com Outras Regras

Complementa a **Regra 03** (proibição de `hashSync`/`compareSync`), **Regra 04** (tokens/chaves do agente ficam no Cofre, não em hash) e **Regra 05** (`sessionVersion`).

## Restrições Inegociáveis

### 1. Requisitos de Senha (`SOFTWARE-DESIGN.md` 3.8)

- **Hashing:** use exclusivamente `bcryptjs` com fator de custo fixo em uma constante nomeada (`BCRYPT_COST = 12`) e API assíncrona (`bcrypt.hash` / `bcrypt.compare`). Nunca use `bcrypt` nativo, `hashSync`, `compareSync` ou SHA-256 para senhas.
- **Política ao definir ou trocar senha:** mínimo de **12 caracteres** e máximo de **72 bytes UTF-8** (medido com `new TextEncoder().encode(value).length <= 72`, nunca contando apenas `.length` por causa de acentos/emojis). Nunca faça `trim()` nem trunque silenciosamente uma senha.
- **Login:** não aplique regras de complexidade no formulário de login (exija apenas campo não vazio dentro do teto de bytes), evitando bloquear contas existentes ou vazar política.
- **Tempo constante:** no login, se o usuário não existir, execute um `bcrypt.compare` dummy contra um hash constante de custo 12 e retorne sempre `AUTH_FAILED`.
- **Rehash e `sessionVersion`:** ao trocar/definir senha, incremente `User.sessionVersion` (`Regra 05`). Se houver hash legado em custo diferente, reescreva apenas `passwordHash` no próximo login bem-sucedido sem alterar `sessionVersion`.

### 2. Geração de Tokens Seguros

- Tokens aleatórios (sessão local do Editor Host, estados OAuth, tokens de uso único) devem usar exclusivamente `globalThis.crypto.getRandomValues` (mínimo 32 bytes em hex).
- Nunca use `Math.random()`, timestamps, `crypto.randomUUID()` ou `crypto.randomBytes` para gerar tokens de segurança.
- Tokens persistidos no banco devem ser gravados apenas como digest SHA-256 (`tokenHash`), nunca em texto puro.

## Auditoria Obrigatória

1. Confirme `BCRYPT_COST = 12` com `bcrypt.hash` / `bcrypt.compare` assíncronos.
2. Confirme validação de mínimo 12 caracteres e máximo de 72 bytes UTF-8 ao definir/trocar senha.
3. Confirme que tokens usam `crypto.getRandomValues` e não `Math.random()`.
4. Confirme que os testes unitários cobrem os limites (11 chars falha, 12 passa, >72 bytes falha).

## Princípio Final

Credenciais fracas ou previsíveis anulam todo o restante da segurança. Use custo 12 assíncrono, respeite o limite real em bytes do bcrypt e gere tokens com `crypto.getRandomValues`.
