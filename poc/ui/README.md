# Protótipo de Interface — Negan (`poc/ui`)

Protótipo descartável de alta fidelidade da interface do **Negan**, construído em HTML, CSS e JavaScript puros (zero dependências) para validar o fluxo de telas e a paleta visual antes da implementação do MVP.

## O que foi construído e testado

- **Identidade visual e paleta de cores** extraídas das imagens em `references/`:
  - Fundos neutros escuros (`#0d0d0d`, `#121212`, `#141414`, `#1a1a1a`) e bordas sutis (`#242424`, `#2e2e2e`).
  - Destaque primário em âmbar/laranja (`#e58a08` / `#f59e0b`).
  - Cores semânticas para status e diff (`#22c55e` verde, `#ef4444` vermelho, `#3b82f6` azul, `#a855f7` roxo, `#eab308` amarelo).
  - Logo do **Negan** copiada para `poc/ui/assets/negan-logo.webp`.
- **Telas navegáveis (seção 3.8 da Fase 03 / RF23):**
  - **Login:** entrada com Google ou email e senha + simulação de mensagem única de erro (`AUTH_FAILED`).
  - **Chat + Atividade:** boas-vindas com logo e prompts rápidos, conversa com card de diff (`+`/`-` além da cor), aviso de arquivo não salvo no editor, aviso e segunda confirmação para arquivo de alto risco (`package.json`, RF27), aprovação/rejeição com comentário (RF26), interrupção (`Esc`) e simulador de estados (`Ocioso`, `Preparando`, `Executando`, `Aguardando aprovação`, `Sem informação de consumo`, `Interrompido por limite`, `Erro`).
  - **Código:** simulação da tela do VS Code embutido (`openvscode-server` em `WebContentsView`) com estados `Disponível`, `Carregando` e `Indisponível`.
  - **Logs:** histórico de execuções com hashes SHA-256 e eventos auditáveis.
  - **Codeburn:** painel de custos, tokens e barras de gasto por execução.
  - **Vault:** estado da credencial do agente (`Antigravity (agy via ACP)`).
  - **Settings:** limites, lista de arquivos sensíveis, definição/troca de senha e diagnóstico.
  - **Em breve (RF23):** itens das Fases 2 e 3 no menu lateral (`SubAgents`, `Skills`, `Kanban`, `MCP Servers`, `Scheduler`, `Canais`, `Conhecimento`, `Pipeline`, `Workflows Dinâmicos`, `Repositórios`, `Cérebro`).

## Resultado e limitações

- **Funcionou:** navegação completa entre todas as telas do MVP e itens "Em breve", troca de estados da execução, fluxo visual de aprovação com segunda confirmação de alto risco e contraste escuro consistente com as referências.
- **Limitações (esperadas na PoC):** dados simulados estaticamente no cliente; sem integração com Electron, `openvscode-server`, Docker/ACP ou banco de dados.

## Como abrir

Abra `poc/ui/index.html` diretamente no navegador ou sirva a pasta `poc/ui/` com qualquer servidor estático local.
