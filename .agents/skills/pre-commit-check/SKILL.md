---
name: pre-commit-check
description: >-
  Executa a verificação determinística pré-commit do Negan: checagem de segredos/.env em stage, typecheck TypeScript, testes unitários no Vitest e limite de 500 linhas em src/. Use antes de commitar, abrir PR ou concluir uma funcionalidade/correção.
---

# Verificação Pré-Commit (Negan)

## Passos

1. Execute [pre-commit-check.ps1](./scripts/pre-commit-check.ps1) a partir da raiz do projeto:
   ```powershell
   powershell -NoProfile -File .agents\skills\pre-commit-check\scripts\pre-commit-check.ps1
   ```
2. Leia a saída. Se alguma verificação falhar:
   - Corrija o código ou remova qualquer `.env` do stage (`git reset HEAD .env`).
   - Execute o script novamente até sair com código `0`.
3. Informe o resumo das verificações ao usuário. Nunca faça commit ou push automaticamente (`GEMINI.md`, seção 6 e Regra 10) — aguarde a confirmação do usuário ou acione o subagente `commiter`.

## Verificação

- `pre-commit-check.ps1` sai com código `0` e imprime `ALL CHECKS PASSED`.

## Proibido

- Nunca pular uma verificação que falhou ou dizer ao usuário que "provavelmente está tudo bem".
- Nunca commitar automaticamente por esta skill.
- Nunca colocar em stage, ler ou imprimir `.env`.
