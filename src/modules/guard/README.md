# Módulo `guard`

Ponto único de validação de segurança para tudo o que entra na cópia de trabalho e tudo o que sai do diff aprovado para o projeto real (`RF09`, `RF10`, `RF20`, `RN01`, `RN02`, `RN07`).

## Quem consome este módulo

- Caso de uso `run-execution.ts` e `approve-execution.ts` em `src/modules/execution/` (via `FilePort` e `verifyDiffBeforeApply`).
- Server Action `start-execution-action.ts` (usando `isHighRiskDiffPath` e `NodeFileAdapter`).

## Estrutura

- `domain/`: validação de caminhos relativos, exclusão de arquivos sensíveis e detecção de arquivos de alto risco (`path-policy.ts`).
- `application/`: verificação pré-aplicação de hashes e existência de arquivos em modo falha fechada (`apply-guard.ts`).
- `infrastructure/adapters/`: adaptador de sistema de arquivos implementando `FilePort` com aplicação atômica e recusa de symlinks (`node-file-adapter.ts`).
- `presentation/validations/`: schemas Zod individuais (`path-grant-schema.ts`, `path-grants-list-schema.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- **Falha fechada:** qualquer erro, exceção ou dúvida resulta em negação.
- Links simbólicos, `.git` e caminhos fora do projeto são sempre recusados, mesmo com `pathGrants`.
