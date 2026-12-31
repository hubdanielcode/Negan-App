# ADR-012: Next.js como interface e servidor local dentro do Electron

- **Estado:** Aceita
- **Data:** 31/12/2026

## Contexto

A interface do Negan precisa de telas ricas em React (Chat, Diff, Codeburn, Logs, Vault, Settings) e integração direta com Auth.js e servidor local dentro do aplicativo Electron.

## Decisão

Executar o **Next.js (TypeScript strict)** em servidor local restrito a `127.0.0.1` dentro do Electron, em vez de exportação estática com IPC ou React puro sem framework.

## Consequências

- **Positivas:** viabiliza Auth.js, Server Actions e roteamento moderno mantendo toda a stack em TypeScript.
- **Negativas:** reversão difícil; introduz um servidor HTTP local que precisa ser protegido com escuta apenas em `127.0.0.1`, porta aleatória e token/sessão.
