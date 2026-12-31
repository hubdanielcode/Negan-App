# ADR-005: Agente e comandos em contêiner por execução sobre cópia do projeto

- **Estado:** Proposta (PoC)
- **Data:** 18/12/2026

## Contexto

Executar o agente diretamente no host ou montando a pasta real do projeto expõe o sistema do desenvolvedor, segredos locais (`.env`, chaves) e arquivos não versionados a alterações ou comandos destrutivos.

## Decisão

Executar o agente e seus comandos dentro de um contêiner Docker por execução (usuário não-root, `--cap-drop=ALL`, `no-new-privileges`, raiz somente leitura, sem socket do Docker), montando apenas uma cópia de trabalho sem os arquivos sensíveis configurados.

## Consequências

- **Positivas:** isolamento forte sem depender da boa vontade do agente; permite que o agente trabalhe livremente na cópia antes da revisão do diff.
- **Negativas:** reversão difícil; exige Docker Desktop (WSL2) ativo no Windows em toda execução e impõe custo de cópia de trabalho e memória.
