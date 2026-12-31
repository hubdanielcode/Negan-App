# ADR-003: Porta de provedor e adaptador ACP sem mediar cada ação

- **Estado:** Proposta (PoC)
- **Data:** 18/12/2026

## Contexto

O núcleo do Negan precisa conversar com provedores de agente de IA de forma substituível (começando pelo Antigravity via `agy` / ACP), sem acoplar a lógica de negócio aos métodos específicos do protocolo.

## Decisão

Definir a interface `ProviderPort` no Core e isolar toda a comunicação ACP em um adaptador dedicado em processo separado, deixando o agente agir livremente dentro do contêiner sem mediar cada chamada via `session/request_permission`.

## Consequências

- **Positivas:** permite trocar de provedor futuramente criando apenas um novo adaptador; reduz latência e complexidade durante a execução da tarefa.
- **Negativas:** depende do comportamento real do ACP do `agy` (login, cancelamento e relato de tokens) a ser validado na PoC 1.
