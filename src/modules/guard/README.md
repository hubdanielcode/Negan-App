# Módulo `guard`

Ponto único de validação de segurança para tudo o que entra na cópia de trabalho e tudo o que sai do diff aprovado para o projeto real (`RF09`, `RF10`, `RF20`, `RN01`, `RN02`, `RN07`).

## Estrutura

- `domain/`: validação de caminhos relativos, exclusão de arquivos sensíveis e detecção de arquivos de alto risco (`path-policy.ts`).
- `application/`: verificação pré-aplicação de hashes e existência de arquivos em modo falha fechada (`apply-guard.ts`).
- `presentation/`: schemas Zod para `pathGrants` e autorização explícita (`guard-schemas.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- **Falha fechada:** qualquer erro, exceção ou dúvida resulta em negação.
- Links simbólicos, `.git` e caminhos fora do projeto são sempre recusados, mesmo com `pathGrants`.
