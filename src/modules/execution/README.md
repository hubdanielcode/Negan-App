# Módulo `execution`

Responsável pelas regras de execução do agente, validação de consumo, cálculo de custo e controle de limites (`RF12`, `RF13`, `RN03`).

## Estrutura

- `domain/`: cálculo puro de custo em USD (`cost.ts`) e avaliação de limites (`limits.ts`).
- `application/`: caso de uso de avaliação de consumo e limites (`evaluate-execution-usage.ts`).
- `presentation/`: schemas Zod de entrada e limites (`execution-schemas.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- `domain/` nunca importa Next.js, React, Prisma, Docker ou Electron.
- Limites de iterações e tempo ativo (`RF13`) valem mesmo quando o provedor não informa tokens.
