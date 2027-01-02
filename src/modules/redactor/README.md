# Módulo `redactor`

Módulo transversal responsável por remover segredos reconhecíveis de qualquer texto vindo do agente antes de gravar, logar ou exibir (`RF14`, `RN05`).

## Quem consome este módulo

- `src/modules/execution/` (`acp-event-parser.ts`, `run-execution.ts`, `approve-execution.ts`, `prisma-storage-adapter.ts`) antes de salvar ou retornar qualquer saída do agente.

## Estrutura

- `domain/`: regras de mascaramento de segredos (`redact.ts`).
- `application/`: casos de uso de sanitização e formatação para `RedactedTextDTO` (`redact-agent-output.ts`, usando `src/types/redactor.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- Todo conteúdo vindo do agente é tratado como não confiável e exibido exclusivamente como texto puro.
