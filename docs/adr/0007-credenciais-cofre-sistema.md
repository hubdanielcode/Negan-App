# ADR-007: Credenciais no cofre do sistema operacional

- **Estado:** Aceita
- **Data:** 31/12/2026

## Contexto

O Negan manipula credenciais de sessão do agente (`agy`) e segredos de conexão (`DATABASE_URL`), que precisam ser lidos de volta pelo processo principal do Electron (para subir o contêiner Docker) e pelo servidor local antes do login — não podendo depender apenas de cookies de navegador (~4 KB) nem vazar em texto puro no disco, no banco ou em logs.

## Decisão

Armazenar todas as credenciais recuperáveis (`agy`, `DATABASE_URL`) exclusivamente no cofre do sistema operacional (**Windows Credential Manager**) através da porta `VaultPort`, mantendo a sessão de login do usuário no Next.js em **cookie `HttpOnly` (Auth.js JWT)** e a senha opcional em hash **bcrypt** no banco.

## Consequências

- **Positivas:** nenhum segredo em texto puro no disco; separação clara entre sessão web (cookie), senha de login (bcrypt) e credenciais de infraestrutura/agente (Credential Manager); reversão fácil pela `VaultPort`.
- **Negativas:** exige validar na PoC os limites de tamanho do Credential Manager caso a sessão do `agy` seja composta por múltiplos arquivos.
