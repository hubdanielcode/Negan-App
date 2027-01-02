# Módulo `vault`

Gerencia o armazenamento seguro de credenciais recuperáveis (como a sessão do agente `agy`) no Windows Credential Manager (`VaultPort`, `ADR-007`).

## Quem consome este módulo

- Tela do Cofre (`src/components/vault/vault-view.tsx`) via Server Actions em `presentation/actions/`.
- Futuras integrações de servidor que precisem ler credenciais do Cofre sem nunca retorná-las ao cliente.

## Estrutura

- `domain/`: validação e normalização de chaves permitidas no Cofre (`vault-key-policy.ts`).
- `infrastructure/adapters/`: adaptador nativo do Windows Credential Manager via PowerShell + `advapi32.dll` (`windows-credential-vault.ts`).
- `presentation/actions/`: Server Actions individuais (`get-vault-status-action.ts`, `save-vault-credential-action.ts`, `remove-vault-credential-action.ts`).
- `presentation/validations/`: schema Zod da credencial (`vault-credential-schema.ts`).
- `__tests__/`: testes unitários no Vitest.

## Regras

- Nenhuma credencial recuperável pode ser gravada no banco PostgreSQL, em texto puro no disco ou retornada ao navegador (`Regra 01` e `Regra 04`).
- As credenciais são enviadas ao processo do Credential Manager apenas via `stdin`.
