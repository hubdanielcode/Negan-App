# Módulo `editor`

Gerencia o contrato, segurança de origem (`127.0.0.1`, porta aleatória, token por sessão) e fallback do Editor Host (`openvscode-server` em `WebContentsView`, `ADR-002`).

## Quem consome este módulo

- Processo principal do Electron (`electron/editor-host.mjs`) e `src/modules/editor/index.ts`.
- Opcionalmente a interface de código, sem acoplar o fluxo principal de execução e diff.

## Estrutura

- `domain/`: geração de token seguro (`crypto.getRandomValues`) e validação de origem `127.0.0.1` (`editor-security.ts`).
- `application/`: leitura resiliente do status do editor (`editor-service.ts`).
- `infrastructure/adapters/`: adaptador fallback quando o editor está indisponível (`unavailable-editor-adapter.ts`).
- `presentation/validations/`: schemas Zod individuais (`editor-bounds-schema.ts`, `editor-status-schema.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- O fluxo pedir tarefa → revisar diff → aprovar/rejeitar → aplicar **nunca** depende do `EditorPort` estar disponível (`Regra 06`).
- O Editor Host não recebe credenciais, não acessa banco e não interage com o Docker.
