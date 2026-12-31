# ADR-008: Contratos internos versionados com Zod

- **Estado:** Aceita
- **Data:** 18/12/2026

## Contexto

A comunicação entre Electron, Renderer Next.js, adaptador ACP e armazenamento envolve payloads externos e eventos assíncronos que podem evoluir ou vir malformados.

## Decisão

Versionar todos os contratos internos e validar toda entrada externa (inclusive saída do agente e eventos IPC) com schemas **Zod**, em vez de depender de contratos implícitos em TypeScript.

## Consequências

- **Positivas:** compatibilidade verificável em tempo de execução, proteção contra entradas inválidas e reversão fácil.
- **Negativas:** pequeno custo de manutenção ao evoluir schemas de eventos e respostas.
