---
name: rule-10-commit-discipline
description: Padrão Conventional Commits, proteção contra vazamento no Git e isolamento de ambiente no Negan.
trigger: always_on
---

# Regra 10 - Disciplina de Commit e Ambiente

Antes de preparar um commit, sugerir mensagem, fazer push ou executar comandos de banco/ambiente, verifique as restrições abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para qualquer operação Git (`git add`, `git commit`, `git push`, histórico), manipulação de `.env*`, migrações Prisma ou seeds.

## O Que Esta Regra Protege

Impede commits com `.env`/segredos, mensagens genéricas que quebram o histórico, alterações não revisadas no repositório e comandos destrutivos em banco de produção ou histórico Git.

## Relação com Outras Regras

Complementa a **Regra 02** (exceção de `docs/CHANGELOG.md`), **Regra 04** (segredos fora do Git) e **Regra 09** (testes e `typecheck` antes do commit).

## Restrições Inegociáveis

### 1. Conventional Commits e Idioma (`GEMINI.md`, seção 8)

- Formato obrigatório: `<tipo>(<escopo>): <descrição>` em **inglês**, imperativo, minúsculo e até 72 caracteres na primeira linha (`feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`).
- Uma mudança lógica por commit. Não misture arquivos gerados (`.next/`, `tsconfig.tsbuildinfo`, `node_modules/`).

### 2. Varredura de Segredos e Verificação

- Nunca faça stage ou commit de arquivos `.env*` (exceto `.env.example` com placeholders) nem de strings com prefixos de chave (`sk_live_`, `sk_test_`, `whsec_`, `AIza`, `re_`, `EAA`).
- Rode `npm run typecheck` (e `npm test` quando configurado) antes de commitar; nunca use `--no-verify`.
- Atualize `docs/CHANGELOG.md` seguindo a skill `generate-changelog` quando concluir modificações relevantes.

### 3. Confirmação Explícita e Comandos Destrutivos (`GEMINI.md`, seção 6 e 7)

- **Nunca faça commit ou push sozinho** sem confirmação do desenvolvedor; o desenvolvedor revisa o diff antes.
- Nunca execute comandos destrutivos (`rm -rf`, `git reset --hard`, `git clean`, `git push --force`, apagar branches) sem confirmação explícita.

### 4. Isolamento de Ambiente (Banco de Dados)

- Testes locais nunca apontam para o banco PostgreSQL de produção no Supabase.
- Comandos destrutivos de schema (`prisma migrate reset`, `--force-reset`, `--accept-data-loss`) só podem rodar com confirmação explícita do ambiente alvo.

## Auditoria Obrigatória

1. Verifique `git status` e `git diff --staged` garantindo ausência de `.env*`, segredos e arquivos de build.
2. Confirme que `npm run typecheck` e os testes aplicáveis passaram.
3. Confirme que a mensagem segue Conventional Commits em inglês e aguarde confirmação antes de commitar/dar push.

## Princípio Final

Histórico limpo, sem segredos e verificado antes de cada commit evita retrabalho e incidentes irreversíveis no repositório e no banco.
