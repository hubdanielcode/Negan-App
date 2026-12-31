---
name: rule-03-async-performance
description: Desempenho assíncrono, timeouts e cancelamento limpo para Electron, Next.js, ACP e Docker no Negan.
trigger: always_on
---

# Regra 03 - Desempenho Assíncrono

Antes de concluir qualquer tarefa que crie ou altere código assíncrono, rotas de API, Server Actions, serviços em `src/core/` ou adaptadores (`ACP`, `Docker`, `Editor Host`, `Prisma`), verifique a implementação contra as restrições abaixo.

## Quando Esta Regra Se Aplica

Esta regra está sempre ativa para `src/app/api/`, Server Actions, `src/core/`, `src/adapters/` e processos do Electron (`Main`, `UtilityProcess`, `Editor Host`), mesmo quando o pedido não mencionar desempenho.

## O Que Esta Regra Protege

- **UI e event loop travados:** chamadas síncronas (`fs.*Sync`, `bcrypt.*Sync`, `execSync`) congelam o servidor Next.js local ou o Electron.
- **Processos e contêineres órfãos:** execuções canceladas (`Esc` / Interromper) ou com timeout precisam encerrar o contêiner Docker e o adaptador ACP sem vazar memória ou CPU.
- **Promises soltas e conexões presas:** operações sem `await` ou queries em loop degradam a responsividade (`RNF03`).

## Relação com Outras Regras

Complementa as **Regras 01 e 02**: nenhuma otimização pode enfraquecer autenticação, validação Zod, verificação do Guard ou o limite de 500 linhas por arquivo em `src/`.

## Restrições Inegociáveis

### 1. Toda Comunicação Externa é Assíncrona e Aguardada

- Use `async/await` de forma consistente em chamadas ao Prisma, Docker, ACP, `openvscode-server` e sistema de arquivos.
- Nunca deixe promises soltas (*floating promises*) sem `await` ou tratamento explícito.
- Proibido usar APIs síncronas bloqueantes no ciclo de requisição (`readFileSync`, `writeFileSync`, `bcrypt.hashSync`, `bcrypt.compareSync`, `execFileSync`).

### 2. Operações Independentes em Paralelo e Sem N+1

- Consultas ou leituras independentes devem rodar com `Promise.all` ou `Promise.allSettled`.
- Nunca execute queries Prisma ou chamadas externas dentro de loops quando houver alternativa em lote (`createMany`, `findMany` com `in`, `select` explícito e paginação com `take`).

### 3. Timeouts e Cancelamento Limpo (ACP, Docker e Editor Host)

- Toda chamada externa ou execução de agente deve respeitar timeouts configuráveis (inatividade no ACP, tempo ativo máximo da execução, `AbortSignal.timeout` em chamadas HTTP).
- Ao interromper uma execução (`RF11` / `Esc`), encerre o contêiner Docker e o `utilityProcess` do ACP no `finally` ou handler de cancelamento, garantindo limpeza completa.
- Mantenha transações Prisma curtas; nunca faça chamadas a Docker, ACP ou disco dentro de uma transação de banco.

### 4. Clientes Compartilhados

- Use o singleton do Prisma; nunca instancie um novo `PrismaClient` por requisição.

## Auditoria Obrigatória

1. Confirme que não há APIs síncronas bloqueantes (`*Sync`) em rotas, actions ou adaptadores.
2. Confirme que não existem promises sem `await` nem queries em loop.
3. Confirme que execuções, chamadas externas e processos filhos possuem timeout e limpeza em `finally`/cancelamento.
4. Execute `npm run typecheck` e os testes aplicáveis.

## Princípio Final

Responsividade é requisito do Negan (`RNF03`): tarefas demoradas rodam isoladas sem bloquear a interface e encerram de forma previsível quando canceladas ou no limite.
