# ADR-006: SQLite local para persistência

- **Estado:** Substituída pela ADR-010
- **Data:** 18/12/2026

## Contexto

Inicialmente considerou-se armazenar o histórico de execuções, eventos e custos localmente em um banco SQLite embarcado para simplificar a infraestrutura.

## Decisão

Adotar SQLite local como banco de dados da aplicação.

## Consequências

- **Positivas:** zero configuração de servidor externo e funcionamento offline imediato.
- **Negativas:** não atende ao requisito RF24 (manter o mesmo histórico sincronizado em dois computadores diferentes). Por isso, esta decisão foi substituída pela ADR-010.
