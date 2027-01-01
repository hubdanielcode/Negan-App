# Módulo `redactor`

Módulo transversal responsável por remover segredos reconhecíveis de qualquer texto vindo do agente antes de gravar, logar ou exibir (`RF14`, `RN05`).

## Estrutura

- `domain/`: regras de mascaramento de segredos (`redact.ts`).
- `application/`: caso de uso para sanitização de saídas do agente (`redact-agent-output.ts`).
- `presentation/`: DTO seguro em texto puro para exibição na UI (`redactor-view-model.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- Todo conteúdo vindo do agente é tratado como não confiável e exibido exclusivamente como texto puro.
