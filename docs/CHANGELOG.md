# Changelog — Negan

Registro cronológico (mais recente no topo) das alterações do projeto para retomada rápida de contexto.

## Índice Rápido

| Data/Hora (UTC-3) | Tipo | Escopo | Resumo | Status |
| :--- | :--- | :--- | :--- | :--- |
| 31/12/2026 01:05 | `feat` | `poc-ui` | Protótipo interativo da interface do Negan com paleta das referências | Concluído |

---

## Histórico de Alterações

### [2026-12-31 01:05 UTC-3] Protótipo interativo da interface do Negan (`feat` · `poc-ui`)

- **O quê:** Criado protótipo descartável de alta fidelidade da interface do Negan em `poc/ui/` com a paleta escura e âmbar das imagens em `references/`, a logo do projeto e todas as telas do MVP + itens "Em breve" (`RF23`), além da padronização dos comentários em bloco para linha única em `poc/ui/index.html`.
- **Quando:** 31/12/2026 às 01:05 (UTC-3).
- **Como:**
  - Implementação em HTML, CSS e JavaScript puros (zero dependências) para respeitar a fase de PoC descrita no `GEMINI.md`.
  - `poc/ui/assets/negan-logo.webp` *(criado)* — logo oficial do Negan usada no login, sidebar e tela inicial do chat.
  - `poc/ui/styles.css` *(criado)* — design system dark (`#0d0d0d`/`#141414`/`#1a1a1a`) com acento âmbar (`#e58a08`/`#f59e0b`) e cores semânticas de status e diff.
  - `poc/ui/index.html` *(criado e alterado)* — telas de Login, Chat + Diff/Atividade, Código (VS Code embutido), Logs, Codeburn, Vault, Settings e Em breve; comentários ajustados para linha única (`<!-- ... -->`).
  - `poc/ui/app.js` *(criado)* — navegação entre telas, simulador de estados de execução, fluxo de aprovação com segunda confirmação de alto risco (`RF27`) e rejeição com comentário (`RF26`).
  - `poc/ui/README.md` *(criado)* — documentação do protótipo da PoC (escopo, resultados e limitações).
- **Resultado:** `Concluído` — `git status -s` limpo apenas com `poc/` e `CHANGELOG.md`; validação via `node --check poc/ui/app.js` bloqueada pelo sandbox ao tentar ler `C:\Users\Login\package.json`.
- **Retomada:** Abrir `poc/ui/index.html` no navegador para revisão visual ou seguir para os protótipos técnicos da PoC listados em `GEMINI.md` (`agy` via ACP em Docker, OAuth PKCE, `openvscode-server`, Prisma/Supabase, proxy).
