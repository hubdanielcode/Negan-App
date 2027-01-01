# Módulo `editor`

Gerencia o contrato, segurança de origem (`127.0.0.1`, porta aleatória, token por sessão) e fallback do Editor Host (`openvscode-server` em `WebContentsView`, `ADR-002`).

## Estrutura

- `domain/`: geração de token seguro (`crypto.getRandomValues`) e validação de origem `127.0.0.1` (`editor-security.ts`).
- `application/`: leitura resiliente do status do editor (`editor-service.ts`).
- `infrastructure/`: adaptador fallback quando o editor está indisponível (`unavailable-editor-adapter.ts`).
- `presentation/`: schemas Zod de bounds e status (`editor-schemas.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- O fluxo pedir tarefa → revisar diff → aprovar/rejeitar → aplicar **nunca** depende do `EditorPort` estar disponível (`Regra 06`).
- O Editor Host não recebe credenciais, não acessa banco e não interage com o Docker.
