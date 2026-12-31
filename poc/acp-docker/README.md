# Protótipo 1 — `agy` via ACP em contêiner Docker (`poc/acp-docker`)

Valida o maior risco técnico da PoC (seção 2 do `GEMINI.md`): executar o `agy` via ACP (`--stdio`) dentro de um contêiner Docker endurecido no Windows.

## O que precisa ser validado

1. **Login e persistência de sessão:** se a autenticação feita uma vez em volume montado (`/home/negan/.gemini`) sobrevive ao `--rm` entre execuções.
2. **Ciclo ACP:** `initialize` → `session/new` → `session/prompt` em contêiner não-root, `--cap-drop=ALL`, `--security-opt=no-new-privileges` e `--read-only`.
3. **Cancelamento:** resposta do `session/cancel` e encerramento limpo do contêiner.
4. **Tokens / Custo:** se o ACP do `agy` informa consumo de tokens (`usage`) ou se será necessário acionar o plano B (`PENDENCIAS.md`).

## Como executar (com Docker Desktop aberto)

1. Build da imagem:
   ```powershell
   docker build -t negan-poc-acp:latest poc/acp-docker
   ```
2. Login interativo único persistindo no volume local:
   ```powershell
   docker run --rm -it -v "${PWD}\poc\acp-docker\.session-data:/home/negan/.gemini" negan-poc-acp:latest acp --login
   ```
3. Teste do fluxo ACP:
   ```powershell
   node poc/acp-docker/test-acp.mjs
   ```

## Resultado

- **Status:** Pendente de execução (Docker Desktop estava desligado no momento da criação).
- **Observações:** Atualizar esta seção após rodar os 3 passos acima.
