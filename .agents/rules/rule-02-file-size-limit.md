---
name: rule-02-file-size-limit
description: Limite máximo de 500 linhas por arquivo de código e estilo em src/.
trigger: always_on
---

# Regra 02 - Limite de Tamanho de Arquivo

Antes de concluir qualquer tarefa que crie ou altere código ou estilos em `src/`, verifique a contagem de linhas dos arquivos modificados contra as restrições abaixo.

## Quando Esta Regra Se Aplica

Esta regra está sempre ativa. Ela se aplica a qualquer tarefa que crie ou edite arquivos TypeScript, JavaScript ou CSS dentro de `src/` (`src/app/`, `src/components/`, `src/types/`, `src/core/`, `src/ports/`, `src/adapters/`, `src/guard/`, `src/redactor/`, `src/lib/`), mesmo quando o pedido não mencionar tamanho de arquivo explicitamente.

**Exceções explícitas:** arquivos de regras (`.agents/rules/*.md`), documentação (`docs/`, incluindo `docs/CHANGELOG.md` e `CHANGELOG.md`) e protótipos descartáveis (`poc/`) **podem** ultrapassar 500 linhas quando necessário para detalhamento completo.

Esta regra nunca deve ser contornada removendo quebras de linha, compactando múltiplas instruções na mesma linha ou apagando tipos e tratamentos de erro para reduzir artificialmente a contagem.

## O Que Esta Regra Protege

Arquivos monolíticos em projetos com agentes de IA degradam rapidamente a qualidade das alterações e aumentam o risco de bugs. Esta regra protege o repositório contra três problemas:

- **Perda de legibilidade e acoplamento acidental:** componentes ou módulos gigantes misturam responsabilidades de UI, estado, validação e infraestrutura no mesmo arquivo.
- **Edições parciais e regressões:** arquivos longos aumentam o consumo de contexto, dificultam revisões de diff no Guard e elevam a chance de edições conflitantes.
- **Violação da arquitetura modular:** impede que `src/app/`, `src/components/` ou futuros módulos de domínio concentrem lógica demais em um único ponto.

## Relação com Outras Regras

Esta regra complementa a **Regra 01 - Isolamento de Segurança**:

- Ao dividir um arquivo grande, nunca mova segredos, queries Prisma ou lógica `server-only` para arquivos importáveis por Client Components (`"use client"`).
- Cada novo arquivo criado na divisão deve respeitar `kebab-case` no nome do arquivo e `PascalCase` em componentes e tipos (`GEMINI.md`, seção 8).

## Restrições Inegociáveis

### 1. Limite Máximo de 500 Linhas em `src/`

- Nenhum arquivo `.ts`, `.tsx`, `.js`, `.jsx` ou `.css` em `src/` pode ultrapassar **500 linhas**.
- Se um arquivo existente estiver acima de 500 linhas ao ser tocado, divida-o antes de adicionar nova lógica.
- Prefira módulos pequenos e coesos (idealmente entre 50 e 300 linhas) com responsabilidade única.

### 2. Divisão por Domínio e Responsabilidade

- Componentes devem ser agrupados por domínio em `src/components/<domínio>/` (`auth`, `layout`, `chat`, `code`, `logs`, `codeburn`, `vault`, `settings`, `ui`).
- Tipos e contratos compartilhados ficam em `src/types/`, nunca misturados dentro de `src/components/`.
- Estilos em `src/app/styles/` devem ser divididos por contexto e importados em `src/app/globals.css`.

### 3. Proibido Compactação Artificial

- Nunca junte várias declarações em uma única linha ou remova formatação legível para burlar o limite de 500 linhas.
- Quando faltar espaço, extraia subcomponentes, hooks, helpers ou parciais CSS reais.

**Exemplo correto:**

```text
src/components/chat/
  chat-view.tsx        (331 linhas)
  high-risk-modal.tsx  (28 linhas)
```

**Exemplo incorreto:**

```text
src/components/negan-shell.tsx  (1030 linhas misturando login, sidebar, chat, logs, codeburn e modais)
```

## Auditoria Obrigatória

Antes de concluir qualquer tarefa que crie ou altere arquivos em `src/`:

1. Verifique a contagem de linhas de todos os arquivos criados ou modificados em `src/`.
2. Confirme que nenhum arquivo em `src/` ultrapassa 500 linhas.
3. Confirme que os novos arquivos seguem `kebab-case` e estão na pasta de domínio adequada.
4. Execute `npm run typecheck` e garanta que não há imports quebrados após a divisão.

## Princípio Final

Manter arquivos enxutos e bem separados por responsabilidade não é estética: é o que mantém o código revisável no diff, seguro contra regressões e sustentável conforme o Negan cresce.
