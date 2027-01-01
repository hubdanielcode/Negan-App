---
name: generate-changelog
description: >-
  Registra automaticamente uma entrada concisa e estruturada em docs/CHANGELOG.md após implementar funcionalidades, corrigir bugs, refatorar, alterar configurações/schema ou atualizar skills/regras. Acione automaticamente sem perguntar ao usuário sempre que modificações relevantes forem concluídas, e consulte docs/CHANGELOG.md ao retomar trabalhos anteriores.
---

# Gerar Changelog (Negan)

## Objetivo

Manter um registro cronológico reverso (mais recente no topo) e fácil de escanear em `docs/CHANGELOG.md`. Cada entrada registra **o que aconteceu, quando aconteceu, como foi feito e o resultado verificado** de forma enxuta, para que qualquer sessão futura retome o contexto em segundos.

## Quando acionar automaticamente (sem perguntar)

Acione esta skill **automaticamente sem perguntar ao usuário** como etapa final (logo após as verificações passarem) sempre que concluir:

- Nova funcionalidade ou mudança de UI/UX
- Correção de bug ou endurecimento de segurança/desempenho
- Refatoração, alteração de schema/migração ou mudança de dependência/configuração
- Adição ou atualização relevante de suíte de testes
- Criação ou atualização de skill, regra ou workflow

**Não** acione para:

- Perguntas e respostas puras, explicações ou exploração somente leitura
- Sugestões descartadas ou não aplicadas
- Microedições sem impacto comportamental ou estrutural

## Como usar ao retomar um trabalho

Quando o usuário pedir para retomar, continuar ou verificar o estado do trabalho anterior:

1. Leia as primeiras ~100 linhas de `docs/CHANGELOG.md` primeiro (tabela **Índice Rápido** + entradas mais recentes).
2. Use os caminhos de arquivo, decisões e notas de **Retomada** para ir direto aos arquivos relevantes sem varrer o repositório inteiro.

## Passos

1. **Colete os fatos** da sessão atual (e `git status --short` se necessário) sem adivinhar nada:
   - Data e hora local em **UTC-3** (`DD/MM/YYYY HH:mm` e `YYYY-MM-DD HH:mm UTC-3`).
   - Tipo da mudança: `feat` | `fix` | `refactor` | `test` | `docs` | `chore` | `infra` | `skill`.
   - Escopo afetado (ex.: `core`, `guard`, `redactor`, `ports`, `auth`, `ui`, `electron`, `prisma`, `rules`).
   - Arquivos exatos criados, alterados ou removidos.
   - Resultados das verificações (`npm run typecheck`, `npm test`, build, checagens manuais).
2. **Abra ou crie `docs/CHANGELOG.md`**:
   - Se `docs/CHANGELOG.md` não existir, crie-o usando o cabeçalho e a tabela **Índice Rápido** de [entry.template.md](./assets/entry.template.md).
3. **Adicione a nova entrada no topo**:
   - Insira uma nova linha no **topo** da tabela `## Índice Rápido` (mais recente primeiro).
   - Insira o bloco completo no **topo** de `## Histórico de Alterações` (logo abaixo do título, mais recente primeiro).
   - Siga estritamente o formato de [entry.template.md](./assets/entry.template.md).
4. **Mantenha objetivo e de alto sinal**:
   - Escreva descrições em português do Brasil (PT-BR), mantendo identificadores de código, caminhos e tags em inglês.
   - Use tópicos curtos e caminhos concretos de arquivos — evite parágrafos longos.
   - Inclua `Retomada` sempre que houver pendências, próximos passos ou pontos de entrada importantes.
   - Nunca inclua segredos, tokens, chaves de API, valores de `.env` ou credenciais.

## Verificação

- `docs/CHANGELOG.md` existe e é Markdown válido.
- A entrada mais recente aparece primeiro tanto no `## Índice Rápido` quanto no `## Histórico de Alterações`.
- Todos os caminhos citados existem (ou estão marcados explicitamente como removidos).
- Nenhum segredo, credencial ou dado sensível foi gravado.

## Proibido

- Nunca perguntar ao usuário antes de atualizar `docs/CHANGELOG.md` após concluir trabalho relevante.
- Nunca sobrescrever ou apagar entradas anteriores — sempre adicionar no topo.
- Nunca inventar resultados de verificação; relate apenas o que foi realmente executado.
- Nunca escrever resumos vagos como "ajustes gerais" — cite o comportamento e os arquivos exatos.
