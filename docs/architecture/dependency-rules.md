# Regras de Dependência (`dependency-rules`)

As regras abaixo são obrigatórias a partir do MVP e garantem que segurança, testabilidade e substituição de infraestrutura não dependam de disciplina informal.

## As 7 regras invioláveis

1. **Core depende apenas de portas, nunca de adaptadores concretos.**
   - `src/core` importa exclusivamente interfaces de `src/ports` (`ProviderPort`, `FilePort`, `EditorPort`, `SandboxPort`, `StoragePort`, `VaultPort`).
   - Adaptadores concretos (`src/adapters`) implementam as portas e são injetados na inicialização.

2. **Todo efeito do agente no projeto real passa pelo Guard.**
   - Dentro do contêiner, o agente age sem mediação em uma cópia de trabalho.
   - No projeto real, nenhuma criação, alteração ou remoção ocorre sem validação e liberação explícita do `src/guard` após aprovação do desenvolvedor.

3. **Falha fechada (`fail-closed`) no Guard.**
   - Qualquer erro, exceção, dúvida de caminho, link simbólico, caminho fora do projeto ou conflito de hash resulta em **negação**, registrada em log técnico.

4. **Nenhuma credencial fora do Cofre.**
   - Segredos recuperáveis (sessão do `agy`, `DATABASE_URL`, chaves) ficam exclusivamente no Windows Credential Manager via `VaultPort`.
   - Única exceção: o hash **bcrypt** da senha opcional de login, gravado pela Autenticação no banco.
   - Sessão web do usuário no Next.js usa **cookie `HttpOnly`** (Auth.js JWT).

5. **Todo texto vindo do agente passa pelo Redator antes de persistir ou exibir.**
   - `src/redactor` remove segredos reconhecíveis de eventos, saídas de comando, logs e exportações.
   - Conteúdo vindo do agente é tratado como não confiável (proteção contra prompt injection) e exibido como texto puro.

6. **O fluxo principal não depende do Editor Host.**
   - Pedir tarefa, revisar o diff, aprovar/rejeitar e aplicar alterações no projeto funcionam normalmente mesmo se o `openvscode-server` estiver carregando ou indisponível.

7. **Editor Host isolado de segredos e infraestrutura.**
   - O `openvscode-server` não recebe credenciais, não acessa o banco de dados, não interage com o Docker e não é alcançável fora da `WebContentsView`.

## Validação de fronteira

- Toda entrada externa (formulários, IPC, respostas do ACP, dados do editor) deve ser validada com **Zod** antes de entrar no Core (`ADR-008`).
