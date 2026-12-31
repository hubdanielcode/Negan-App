# Fronteiras de Módulos (`module-boundaries`)

Cada módulo tem uma responsabilidade única e limites claros do que pode importar ou acessar.

| Módulo / Camada | Pasta prevista | Responsabilidade | O que NÃO pode fazer |
| --- | --- | --- | --- |
| **UI & App Router** | `src/app/`, `src/components/` | Telas React (Login, Chat, Diff, Logs, Codeburn, Vault, Settings, Em breve) e estado visual | Acessar Node.js, sistema de arquivos, Docker, Prisma ou Cofre diretamente |
| **Autenticação** | `src/core` / rotas Auth.js | Auth.js (JWT) com Google OAuth (PKCE) e email/senha com vinculação por email | Expor hash bcrypt ou mensagens de erro distintas no login (`AUTH_FAILED` único) |
| **Core** | `src/core/` | Máquina de estados da execução, coordenação de cópia/diff/aplicação e cálculo de custos | Importar adaptadores concretos (`Prisma`, `Docker`, `ACP`, `Credential Manager`) |
| **Ports** | `src/ports/` | Contratos TypeScript (`ProviderPort`, `FilePort`, `EditorPort`, `SandboxPort`, `StoragePort`, `VaultPort`) | Conter lógica de negócio ou dependências de infraestrutura |
| **Guard** | `src/guard/` | Filtrar arquivos sensíveis da cópia, validar limites (tokens, iterações, tempo), detectar alto risco (`.vscode/`, `package.json`, hooks, CI) e liberar escrita | Aplicar alterações sem aprovação explícita ou ignorar erro/conflito |
| **Redator** | `src/redactor/` | Sanitizar segredos em eventos, logs e respostas do agente | Permitir gravação/exibição de saída bruta do agente sem passar pela sanitização |
| **Adapters** | `src/adapters/` | Implementações concretas: ACP (`utilityProcess`), sistema de arquivos local, `openvscode-server`, Docker, Prisma/Supabase e Credential Manager | Conter regras de negócio ou burlar o Guard para escrever no projeto |

## Portas do Core

- **`ProviderPort`**: envia tarefas, recebe eventos validados e cancela execução (primeiro adaptador: Antigravity via ACP).
- **`FilePort`**: cria cópia de trabalho, calcula hashes SHA-256, gera diff e aplica patch aprovado.
- **`EditorPort`**: sobe/reinicia o `openvscode-server`, abre arquivos e consulta arquivos com alterações não salvas via extensão-ponte.
- **`SandboxPort`**: cria rede interna, proxy de saída e contêiner endurecido; aplica timeouts e encerra o contêiner.
- **`StoragePort`**: persiste histórico de execuções, eventos, tokens e custos no PostgreSQL (Supabase via Prisma).
- **`VaultPort`**: guarda, substitui e remove credenciais no Windows Credential Manager.
