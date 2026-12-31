# Como Funciona (`how-it-works`)

Fluxo completo de ponta a ponta de uma tarefa no **Negan** (ciclo do MVP: abrir projeto → pedir tarefa → revisar diff → aprovar ou rejeitar → consultar custo).

## 1. Autenticação
1. O usuário entra via **Google OAuth** (navegador do sistema com loopback + PKCE) ou **email e senha** (hash bcrypt), com vinculação automática de conta pelo email (`ADR-011`).
2. A sessão autenticada fica em cookie `HttpOnly` (Auth.js JWT). Falhas de login exibem sempre a mesma mensagem genérica (`AUTH_FAILED`).

## 2. Preparação do ambiente isolado
1. Ao enviar uma tarefa no **Chat**, o Core verifica se já existe outra execução ativa neste computador (`RF25` — apenas 1 por vez).
2. O **Guard** seleciona os arquivos do projeto excluindo padrões sensíveis (`.env`, `*.pem`, `*.key`, etc. — `RF20`).
3. O `FilePort` cria uma **cópia de trabalho** e registra os hashes SHA-256 originais dos arquivos.
4. O `SandboxPort` sobe o **contêiner Docker** endurecido (sem acesso à pasta real, usuário não-root, raiz somente leitura) conectado apenas ao **proxy de saída** com allowlist.

## 3. Execução do agente via ACP
1. O adaptador ACP (`utilityProcess` separado) envia o prompt para o agente (`agy`) usando a credencial recuperada do Cofre (`VaultPort`).
2. O agente trabalha livremente dentro da cópia no contêiner.
3. Eventos de progresso, tokens e respostas são validados com **Zod** pelo adaptador ACP e passam pelo **Redator** antes de irem para a UI, para o painel **Atividade** e para o histórico no PostgreSQL (Prisma).
4. Limites rígidos de **tokens/custo**, **iterações** e **tempo ativo** (ou botão/atalho `Esc` de **Interromper**) encerram o contêiner imediatamente se atingidos.

## 4. Revisão do Diff e Aprovação (Guard)
1. Ao concluir, o Core gera o diff consolidado entre a cópia modificada e a pasta real do projeto.
2. A tela do **Chat** exibe os arquivos criados, alterados e removidos (`+`/`-` além da cor), além de alertas para:
   - Arquivos abertos com alterações não salvas no **Editor Host** (`openvscode-server`).
   - Arquivos de alto risco (`.vscode/`, scripts do `package.json`, hooks do Git, CI), exigindo **segunda confirmação explícita** (`RF27`).
3. **Se o usuário rejeitar:** nada é aplicado ao projeto real; um comentário opcional (`RF26`) pode ser enviado na próxima execução.
4. **Se o usuário aprovar:** o **Guard** confere se os hashes dos arquivos no projeto real não mudaram durante a execução; se estiver tudo íntegro, aplica todas as alterações no projeto real e registra o resultado e o custo final no **Codeburn** e nos **Logs**.
