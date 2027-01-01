---
name: rule-06-clean-architecture
description: Portas e adaptadores, organização em camadas e fronteiras do Core no Negan.
trigger: always_on
---

# Regra 06 - Arquitetura Limpa

Consulte também `docs/architecture/dependency-rules.md` e `docs/architecture/layering.md`.

## Quando Esta Regra Se Aplica

Sempre ativa para qualquer tarefa que crie ou altere lógica de negócio, casos de uso, rotas/actions, `src/modules/<contexto>/`, `src/shared/ports/`, `src/app/` ou `src/components/`.

## O Que Esta Regra Protege

Impede acoplamento entre regras de negócio/segurança e tecnologias externas (Electron, Next.js, Prisma, Docker, `agy`/ACP, `openvscode-server`), evitando lógica duplicada em pontos de entrada e garantindo testabilidade sem banco ou contêiner.

## Relação com Outras Regras

Trabalha junto com a **Regra 01** (fronteiras de confiança), **Regra 02** (limite de 500 linhas e `kebab-case`) e **Regra 09** (testes unitários no núcleo puro).

## Restrições Inegociáveis

### 1. Direção de Dependências (`presentation -> application -> domain`)

- **`domain` (`src/modules/<contexto>/domain/`)**: regras e modelos puros (máquina de estados, políticas do Guard, limites, cálculo de custo). Nunca importa Electron, Next.js, React, Prisma, Docker, `server-only` ou `node:*`.
- **`application` (`src/modules/<contexto>/application/`)**: casos de uso e coordenação, consumindo contratos em `src/shared/ports/` (`ProviderPort`, `FilePort`, `EditorPort`, `SandboxPort`, `StoragePort`, `VaultPort`). Depende apenas de `domain` e `shared/ports`, nunca de adaptadores concretos.
- **`infrastructure` (`src/modules/<contexto>/infrastructure/`)**: implementa os contratos de `src/shared/ports/` (ACP, Docker, Prisma, `openvscode-server`, Credential Manager, `fs`). O domínio e a aplicação não importam adaptadores diretamente.
- **`presentation` (`src/app/`, `src/components/`, `src/modules/<contexto>/presentation/`)**: apenas interface, schemas de entrada e delegação. Nunca contém regras de negócio nem acessa Prisma, Docker ou Cofre.

### 2. Pontos de Entrada Finos

- Server Actions e Route Handlers apenas: autenticam (`auth()`), aplicam rate limit, validam com **Zod**, delegam para o caso de uso passando `userId` da sessão e devolvem resposta segura.
- Lembre-se: toda função exportada de um arquivo `"use server"` é um endpoint público; nunca exporte helpers internos ou consultas sem checagem de sessão.

### 3. Independência do Editor Host e Centralização no Guard

- O fluxo pedir tarefa → revisar diff → aprovar/rejeitar → aplicar no projeto **não pode depender** do `openvscode-server` (`EditorPort`).
- Toda escrita no projeto real passa exclusivamente pelo **Guard** em modo de falha fechada.
- Não crie abstrações genéricas para um único uso (`GEMINI.md`, seção 6); prefira funções claras e coesas.

## Auditoria Obrigatória

1. Confirme que `src/modules/<contexto>/domain/` e `application/` não importam implementações de `infrastructure/` nem React/Next.js.
2. Confirme que pontos de entrada apenas validam e delegam.
3. Confirme que o fluxo principal não depende do `EditorPort` estar disponível.
4. Execute `npm run typecheck`.

## Princípio Final

Manter o Core preso apenas às Portas permite trocar o provedor de IA, o banco ou o editor sem reescrever o coração nem a segurança do Negan.
