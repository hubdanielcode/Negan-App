# ADR-009: Diff e aprovação da execução inteira na interface própria

- **Estado:** Aceita
- **Data:** 18/12/2026

## Contexto

O fluxo principal do MVP precisa permitir revisar alterações propostas pelo agente e decidir se entram ou não no projeto real, sem depender de o Editor Host estar disponível.

## Decisão

Exibir o diff consolidado e exigir aprovação ou rejeição da **execução inteira** diretamente na interface própria do Chat (com aplicação no projeto real feita pelo Core via Guard), em vez de aprovar ação por ação ou arquivo por arquivo no VS Code.

## Consequências

- **Positivas:** fluxo simples, consistente e independente do `openvscode-server`; garante atomicidade lógica do resultado aprovado.
- **Negativas:** rejeitar o resultado descarta todas as alterações daquela execução (mitigado pelo comentário de rejeição em RF26).
