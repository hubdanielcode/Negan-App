# ADR-010: PostgreSQL no Supabase com Prisma

- **Estado:** Aceita
- **Data:** 18/12/2026

## Contexto

O requisito RF24 exige manter o mesmo histórico de execuções, tokens, custos e erros sincronizado em dois computadores diferentes do desenvolvedor, mantendo o caminho local do projeto por máquina.

## Decisão

Substituir a ADR-006 e adotar **PostgreSQL hospedado no Supabase**, acessado exclusivamente via **Prisma** (sem SDK, Data API, Storage, Realtime ou Supabase Auth).

## Consequências

- **Positivas:** resolve a sincronização entre dois computadores sem implementar motor de sync próprio; mantém apenas o banco no provedor externo.
- **Negativas:** reversão difícil; exige conexão com a internet para gravar/consultar histórico remoto e validação do Prisma com o pooler do Supabase (PoC 4).
