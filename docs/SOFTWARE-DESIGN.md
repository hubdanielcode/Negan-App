# Fase 03 — Design e Arquitetura (v0.11)

## 3.1 Objetivo

Decidir **como a plataforma será construída** para atender aos requisitos da Fase 02: estrutura técnica (componentes, dados, interfaces, segurança, infraestrutura) e experiência de uso.

O detalhamento se concentra no **MVP**. As fases posteriores aparecem como **pontos de extensão**, para que skills, MCPs, workflows e múltiplos provedores possam entrar sem reescrever o núcleo. Na interface, elas aparecem no menu, sem funcionalidade.

### Justificativa

Decisões de arquitetura são as mais caras de mudar depois. Por isso são conscientes e registradas (ADRs). Vários pontos dependem da PoC (Antigravity via ACP, isolamento no Windows, login do Google no desktop, VS Code embutido no Windows). A arquitetura **isola essas incertezas atrás de interfaces substituíveis**, de modo que um resultado ruim na PoC troque um adaptador e não o sistema inteiro.

### Estado dos requisitos

Esta versão **propõe** requisitos novos (3.15) com ID e critério de aceite. Eles só valem depois de aprovados na Fase 02 (nova versão). Até lá, o design não é base de implementação.

### Glossário

Além dos termos das fases 01 e 02:

| Termo             | Definição adotada no projeto                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Monolito modular  | Uma aplicação dividida em módulos com fronteiras explícitas, sem serviços de rede entre eles.                                        |
| Porta (Port)      | Interface que o núcleo usa para falar com o mundo externo (provedor, contêiner, arquivos, banco, cofre, editor).                     |
| Adaptador         | Implementação de uma porta para uma tecnologia concreta (por exemplo, o adaptador ACP).                                              |
| Core              | Módulo central que conduz a execução e depende apenas de portas.                                                                     |
| Guard             | Módulo que decide se cada efeito do agente no projeto real é permitido, exige aprovação ou é negado.                                 |
| Redator           | Módulo que remove segredos reconhecíveis de qualquer texto antes de ser gravado ou exibido.                                          |
| Editor Host       | Processo que roda o VS Code embutido (openvscode-server) sobre a pasta real do projeto.                                              |
| Extensão-ponte    | Extensão própria do VS Code embutido que liga o editor ao Core (abrir arquivo ou diff, informar arquivos com alterações não salvas). |
| ADR               | Architecture Decision Record: contexto, alternativas, decisão e consequências.                                                       |
| STRIDE            | Método de modelagem de ameaças.                                                                                                      |
| Falha fechada     | Em caso de erro, a decisão padrão é negar a ação.                                                                                    |
| Cópia de trabalho | Cópia do projeto, sem arquivos sensíveis, onde o agente trabalha dentro do contêiner.                                                |
| Patch pendente    | Diff da execução guardado em disco local, aguardando a decisão do desenvolvedor.                                                     |

## 3.2 Entradas e Direcionadores de Arquitetura

### Entradas

- Requisitos da Fase 02 (versão 0.5, aprovação pendente) mais os requisitos novos propostos em 3.15.
- Premissas e restrições da Fase 01: uso pessoal, tecnologias existentes, modularidade, licenças compatíveis, orçamento e tempo limitados.
- Decisões da seção 2.8: Electron, Windows, contêiner para os comandos do agente e **VS Code embutido no MVP** (decisão do desenvolvedor, mantida na v0.9; ADR 013 reescrita).
- Stack: Next.js, TypeScript, Prisma, Supabase somente como PostgreSQL, Auth.js (JWT) com Google OAuth e email/senha, Zod e Vitest.
- Decisão do desenvolvedor: **Supabase e login com senha entram já no MVP.**
- Cada usuário tem o seu histórico e o acessa nos dois computadores.
- Referência de interface: aplicativo Negan, com cada área em tela própria, acessada por menu lateral.

### Direcionadores

| Direcionador                                    | Origem                        | Efeito na arquitetura                                                                                                            |
| ----------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Nada chega ao projeto sem aprovação             | RN01, RN02, RN03, RN07        | Agente em contêiner sobre uma cópia; Guard único para o que entra na cópia e o que sai dela                                      |
| Trocar provedor sem alterar o resto             | RF07, RNF07                   | Porta de provedor com adaptador ACP; cada chat mantém seu provedor                                                               |
| Agente e comandos isolados                      | RF18, RNF05, RN06             | Contêiner endurecido por execução; terminal do usuário separado                                                                  |
| Funcionar sem saber o consumo                   | RF12, RF13                    | Limites de iteração e tempo independentes de tokens                                                                              |
| Histórico privado e igual nos dois computadores | RF14, RF15, RF24, RNF13       | PostgreSQL no Supabase, eventos append-only, acesso só pelo servidor local, RLS fechado                                          |
| Aprovação no chat; código no VS Code            | Decisão de interface          | Menu lateral; diff na interface própria; VS Code embutido em tela própria, aberto só quando o desenvolvedor quiser ler ou editar |
| Não depender de o agente pedir permissão        | Relatos de falha no `agy acp` | Aprovação do resultado inteiro ao fim da execução                                                                                |
| Entrar com Google ou email e senha              | RF21, RF22                    | Auth.js com dois métodos para a mesma conta                                                                                      |
| Não passar informação desnecessária             | RNF14                         | Mensagens de erro genéricas; detalhe só no log técnico local                                                                     |
| Credenciais nunca em texto puro persistente     | RNF04, RN05                   | Cofre do sistema; senha só como hash; sessão do agente temporária em memória                                                     |
| Segredos fora do histórico                      | RN05, RF14                    | Redator antes de gravar qualquer evento                                                                                          |
| O editor não pode enfraquecer o resto           | RNF12, RN01                   | Editor Host em processo separado, sem acesso a banco, cofre e Docker; fluxo de aprovação independe dele                          |

**Conclusão:** O formato é decidido pelos riscos de ação indevida e de acoplamento a um provedor: monolito modular com fronteiras rígidas nos pontos de risco.

## 3.3 Arquitetura de Alto Nível

**Estilo adotado: monolito modular dentro de um aplicativo Electron**, em portas e adaptadores.

- **Por que não microsserviços:** uma máquina de execução por vez e nenhuma necessidade de escalar partes de forma independente.
- **Por que há multiusuário, apesar de uso pessoal:** a decisão do desenvolvedor é ter conta e histórico próprios acessíveis em dois computadores (RF21, RF22 e RF24). O custo é aceito e controlado em 3.9 e 3.10.
- **Por que não event-driven ou serverless:** o fluxo do MVP é sequencial (pedir, revisar, aprovar).
- **Por que modular:** as fases 2 a 4 entram como módulos e adaptadores novos.

### Contexto e contêineres (C4, níveis 1 e 2)

```mermaid
flowchart TB
  dev(["Desenvolvedor"])

  subgraph app["Aplicativo Electron (monolito modular)"]
    ui["UI em Next.js<br/>login, menu, chat, diff, logs"]
    core["Servidor local Next.js + Core<br/>Auth.js, execução, Guard, Redator, custos"]
    acp["Processo do adaptador ACP<br/>utilityProcess, valida a saída do agente"]
    editor["Editor Host<br/>openvscode-server em visão própria (aba Código)"]
    vault["Cofre de credenciais"]
  end

  copy["Cópia de trabalho<br/>sem arquivos sensíveis"]
  patch["Patch pendente<br/>disco local"]
  subgraph sandbox["Rede interna + contêiner Docker por execução"]
    agent["Processo do agente<br/>Antigravity via ACP"]
    proxy["Proxy de saída<br/>allowlist"]
  end
  files["Pasta do projeto"]
  store[("PostgreSQL no Supabase<br/>usuário e histórico")]
  google["Google OAuth"]
  ia[("Serviço de IA")]
  reg[("Registries de pacotes<br/>somente leitura")]
  openvsx[("Open VSX<br/>extensões da allowlist")]

  dev --> ui
  dev --> editor
  ui <--> core
  core <-->|"Prisma sobre TLS"| store
  core <-->|"login com Google"| google
  core <--> vault
  core -->|"cria a cópia"| copy
  core -->|"grava o diff"| patch
  core <-->|"compara e grava o aprovado"| files
  core <-->|"ciclo de vida e avisos (extensão-ponte)"| editor
  editor <-->|"abre e edita"| files
  editor -->|"instala extensões"| openvsx
  core <-->|"eventos já validados"| acp
  acp <-->|"ACP (JSON-RPC sobre stdio)"| agent
  agent <--> copy
  agent --> proxy
  proxy --> ia
  proxy --> reg
```

### Processos em execução

| Processo                  | O que roda                                                                                                   | Observação                                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Main do Electron          | Shell, servidor Next.js local, Auth.js, Core, Guard, Redator, Prisma, adaptadores de arquivo, Docker e cofre | Escuta só em 127.0.0.1, porta aleatória. Único processo com acesso ao banco, ao cofre e ao Docker                                        |
| Processo do adaptador ACP | `utilityProcess` que conversa com o agente, faz o parsing e valida a saída (Zod)                             | Sem acesso ao banco, ao cofre nem à pasta real. Só entrega eventos validados ao Main                                                     |
| Editor Host               | openvscode-server com a extensão-ponte, em processo filho separado do Main                                   | Escuta só em 127.0.0.1, porta aleatória, com token por sessão. Abre a pasta real do projeto. Sem acesso ao banco, ao cofre nem ao Docker |
| Renderer                  | Telas em React servidas pelo Next.js                                                                         | Sem acesso ao Node; fala por Server Actions e rotas autenticadas                                                                         |
| Visão do editor           | `WebContentsView` do Electron que exibe o Editor Host na aba Código                                          | Sem preload, sem `nodeIntegration`; navegação limitada à origem do Editor Host                                                           |
| Contêiner do agente       | Agente e comandos dele                                                                                       | Vê só a cópia e a sessão temporária; sem credenciais do banco nem do Google do usuário                                                   |
| Contêiner proxy           | Proxy de saída com allowlist                                                                                 | Única rota de rede do agente                                                                                                             |

### Stack

| Camada                     | Escolha                                   | Observação                                                                           |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| Desktop                    | Electron                                  | Fase 02                                                                              |
| Interface e servidor local | Next.js e TypeScript                      | Roda dentro do app                                                                   |
| Editor embutido            | VS Code via openvscode-server             | Processo separado; extensões só da allowlist (Open VSX)                              |
| Banco                      | Supabase, somente PostgreSQL              | Sem SDK, Data API, Storage, Realtime ou Supabase Auth                                |
| ORM                        | Prisma                                    | Só no servidor local. `DATABASE_URL` pelo pooler; `DIRECT_URL` só para migrações     |
| Autenticação               | Auth.js (JWT), Google OAuth e Credentials | Senha opcional, definida após login com Google                                       |
| Validação                  | Zod                                       | Toda entrada externa, inclusive a saída do agente                                    |
| Testes                     | Vitest e Playwright                       | Unitário, contrato, integração e E2E do fluxo de aprovação                           |
| Segredos                   | Cofre do sistema                          | Guarda a sessão do agente e credenciais de provedores. O hash da senha fica no banco |

### VS Code embutido

O VS Code embutido volta ao MVP por decisão do desenvolvedor (ADR 013, reescrita na v0.9). Ele é o lugar onde o desenvolvedor lê, e se quiser edita, o código do projeto; fica em tela própria e só é aberto quando necessário.

- **Editor Host:** o openvscode-server roda em processo filho separado do Main, no computador do desenvolvedor, sobre a **pasta real** do projeto. Escuta só em 127.0.0.1, em porta aleatória, com token de conexão por sessão.
- **Exibição:** a aba Código mostra o editor em uma `WebContentsView` do Electron, e não em `iframe` dentro da página Next.js. Assim a CSP da interface não precisa de exceção para embutir o editor.
- **Extensão-ponte (própria):** abre um arquivo ou um diff a partir da interface e informa ao Core os arquivos com alterações não salvas, para o aviso antes de aplicar uma aprovação (ver “Edição não salva” em 3.15).
- **Extensões:** só as da allowlist, de versão fixada, instaladas pelo Open VSX. Workspace Trust ativo.
- **Windows:** as opções A, B e C de execução do openvscode-server no Windows voltam como validação da PoC (3.15). Os critérios precisam ser redefinidos, porque a v0.8 removeu o texto delas.
- **Fronteira com o agente:** o agente nunca vê o editor nem a pasta real. O que o desenvolvedor edita no editor é ação dele, fora do Guard; o hash dos arquivos do diff (3.5) protege a aplicação contra edições conflitantes.
- **Independência:** o fluxo de pedir, revisar, aprovar e aplicar **não depende do Editor Host**. Se ele cair, só a aba Código fica indisponível.

**Conclusão:** Monolito modular com o editor embutido isolado em processo próprio, atrás de uma `EditorPort` substituível.

## 3.4 Componentes e Responsabilidades

| Módulo                         | Responsabilidade                                                                                                                                             | Atende                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Shell                          | Janela, ciclo de vida dos processos filhos (servidor local, ACP, Editor Host), visão do editor, endurecimento do Electron                                    | RNF09, RNF12                                      |
| UI                             | Login, menu, chat, diff, aprovação, interrupção, logs, custos, configurações                                                                                 | RF05, RF08 a RF10, RF15, RF16, RF23, RNF03, RNF08 |
| Autenticação                   | Auth.js com Google e senha; definição e troca de senha; bloqueio; mensagens genéricas                                                                        | RF21, RF22, RNF14                                 |
| Core                           | Máquina de estados; cria a cópia; consome eventos; gera e persiste o patch; aplica o aprovado; consulta o aviso de arquivos não salvos                       | RF08, RF11, RF13, RF25                            |
| Guard                          | Define o que entra na cópia (RN02, RN07), verifica limites (RN03) e só libera a aplicação de um resultado aprovado (RN01), após conferir os arquivos do diff | RF09, RF10, RF12, RF13, RF19, RF20                |
| Redator                        | Remove segredos reconhecíveis de eventos, saídas de comando, logs e exportações                                                                              | RN05, RF14                                        |
| Custos                         | Converte tokens em custo quando o provedor informa consumo                                                                                                   | RF12, RN04                                        |
| ProviderPort e adaptador ACP   | Contrato único de provedor; o adaptador conhece os métodos do ACP e responde automaticamente aos pedidos de permissão do agente                              | RF07, RF08, RNF06                                 |
| FilePort e adaptador local     | Cria a cópia, calcula hashes, lê arquivos e grava o resultado aprovado                                                                                       | RF09, RF16                                        |
| EditorPort e Editor Host       | Sobe, encerra e reinicia o openvscode-server; gerencia token, extensões da allowlist e Workspace Trust; recebe da extensão-ponte os arquivos não salvos      | RF01 a RF04, RF17, RN06, RNF09, RNF10             |
| SandboxPort e adaptador Docker | Cria rede interna, proxy e contêiner endurecido; aplica limites e timeout; encerra processos                                                                 | RF11, RF18, RF19, RNF05                           |
| StoragePort e adaptador Prisma | Histórico no PostgreSQL, fila local de eventos, migrações, filtro pelo dono e exportação                                                                     | RF14, RF15, RF24, RNF13                           |
| VaultPort e adaptador do cofre | Guarda, substitui e remove credenciais                                                                                                                       | RF06, RN05, RNF04                                 |
| Registro (log)                 | Logs técnicos estruturados, sem credenciais e redigidos                                                                                                      | RN05, RNF13, RNF14                                |

### Regras de dependência

1. O **Core** depende só de portas (Provider, File, Editor, Sandbox, Storage, Vault), nunca de adaptadores concretos.
2. **Todo efeito do agente no projeto real passa pelo Guard.** Dentro do contêiner, o agente age sem mediação.
3. **Falha fechada:** erro, exceção ou dúvida no Guard resulta em negação, registrada.
4. Nenhum módulo grava credencial fora do Cofre. Única exceção: o hash bcrypt da senha, gravado pela Autenticação.
5. **Todo texto vindo do agente passa pelo Redator antes de ser gravado, logado ou exibido.**
6. O fluxo de pedir, revisar, aprovar e aplicar **não depende do Editor Host**.
7. O Editor Host não recebe credenciais, não acessa o banco e não é alcançável por nada além da visão do editor.

### Pontos de extensão (fases 2 a 4)

| Fase | Ponto de extensão                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------- |
| 2    | Novos tipos de ação no Guard (skill ou MCP); troca do editor por outra implementação da `EditorPort`, se necessário |
| 3    | Módulo de workflows que orquestra várias execuções e persiste o estado                                              |
| 4    | Novos adaptadores de provedor; visualização lendo o banco e o código                                                |

## 3.5 Fluxo Principal e Estados da Execução

```mermaid
sequenceDiagram
  actor Dev as Desenvolvedor
  participant UI
  participant Core
  participant Guard
  participant Fs as Pasta do projeto
  participant Sbx as Contêiner com agente

  Dev->>UI: descreve a tarefa no chat
  UI->>Core: iniciar execução
  Core->>Guard: o que pode ser copiado (RN02, RN07)
  Core->>Fs: cria a cópia de trabalho e guarda os hashes
  Core->>Sbx: sobe rede, proxy e contêiner; envia a tarefa (ACP)
  Sbx-->>Core: mensagens, eventos e consumo (validados e redigidos)
  Sbx-->>Core: fim
  Core->>Sbx: encerra o contêiner
  Core->>Core: gera o patch e grava em disco local
  Core->>UI: mostra o diff completo (RF16)
  Dev->>UI: aprova ou rejeita a execução inteira
  Core->>Guard: confere os arquivos do diff antes de aplicar
  Core->>Core: consulta o Editor Host por arquivos do diff com alterações não salvas
  Core->>Fs: grava, se aprovada
  Core->>Core: calcula custo e registra (RF14)
  Core->>UI: resumo, tokens e custo
```

Se o desenvolvedor rejeitar, nada é gravado no projeto. Ele pode **rejeitar com um comentário**: a próxima execução do chat parte do projeto real e o Core informa ao agente que o resultado anterior foi rejeitado, com o comentário. O patch rejeitado é mantido por 7 dias para consulta e depois apagado.

### Estados da execução

```mermaid
stateDiagram-v2
  [*] --> Preparando: iniciar
  Preparando --> EmExecucao: cópia e contêiner prontos
  EmExecucao --> AguardandoAprovacao: agente termina com alterações
  EmExecucao --> Concluida: agente termina sem alterações
  AguardandoAprovacao --> Concluida: aprovada ou rejeitada
  AguardandoAprovacao --> AguardandoAprovacao: app reaberto, patch recuperado do disco
  Preparando --> Interrompendo: desenvolvedor interrompe
  EmExecucao --> Interrompendo: desenvolvedor interrompe
  Interrompendo --> Interrompida: contêiner encerrado
  EmExecucao --> Interrompida: app fechado ou travado
  EmExecucao --> LimiteAtingido: RF12 ou RF13
  Preparando --> Erro: falha
  EmExecucao --> Erro: falha do provedor, contêiner ou log
  Concluida --> [*]
  Interrompida --> [*]
  LimiteAtingido --> [*]
  Erro --> [*]
```

### Decisões de fluxo

- **Aprovação do resultado inteiro:** aprova ou rejeita todas as alterações da execução.
- **Comandos sem aprovação:** dentro do contêiner o agente lê, escreve e executa livremente. Pedidos `session/request_permission` são aceitos pelo adaptador e registrados.
- **Aplicação pelo Core:** o Guard confere **só os arquivos que o diff toca**: o hash de cada arquivo modificado ou apagado deve ser igual ao do momento da cópia, e cada arquivo criado não pode existir. Edições do desenvolvedor em outros arquivos durante a execução **não** impedem a aplicação. Se algum arquivo do diff mudou, nada é aplicado e a tela de aprovação lista quais arquivos conflitam, com a opção de executar de novo.
- **Arquivos abertos no editor:** antes de gravar, o Core pergunta ao Editor Host (extensão-ponte) se algum arquivo do diff está aberto com alterações não salvas. Se estiver, a aplicação é recusada com a lista desses arquivos, para o desenvolvedor salvar ou descartar e tentar de novo. Se o Editor Host estiver fora do ar, a aplicação segue só com a conferência por hash.
- **Patch pendente persistido:** o diff é gravado em disco local (diretório de dados do app, fora do banco e do projeto) ao fim da execução. Se o app fechar em `AguardandoAprovacao`, o estado e o patch são recuperados ao reabrir. A cópia de trabalho pode ser apagada; o patch basta para aplicar.
- **Alcance de RN01:** a garantia cobre **arquivos do projeto** quanto às ações do agente. Efeitos externos de comandos permitidos ficam limitados pelo isolamento (sem acesso ao host, rede só por allowlist de leitura e de provedor); o que um comando faz _dentro_ do contêiner some com ele. Edições feitas pelo próprio desenvolvedor no editor não são ações do agente e ficam fora de RN01.
- **Registro antes do efeito:** vale para os efeitos do Core. Eventos do agente são registrados conforme informados, sem garantia de completude.
- **Descarte:** execução interrompida, com erro ou no limite não aplica nada; cópia apagada. O patch só é mantido para execuções que chegaram a gerar diff.
- **Tempo:** RF13 conta só o tempo ativo; a espera pela aprovação fica fora.
- **Interrupção:** o Core envia o cancelamento ao agente e encerra o contêiner.

**Conclusão:** A barreira é o contêiner endurecido mais a aprovação do resultado, sem depender do comportamento do agente.

## 3.6 Modelagem de Dados

Banco **PostgreSQL no Supabase**, acessado só pelo Prisma no servidor local. Os dois computadores usam o mesmo banco. **Nenhuma credencial de provedor fica no banco.**

```mermaid
erDiagram
  USER ||--o{ PROJECT : "possui"
  USER ||--o{ DEVICE : "usa"
  USER ||--o{ AGENT_CONFIG : "configura"
  USER ||--o{ SETTING : "define"
  PROJECT ||--o{ PROJECT_LOCATION : "está em"
  DEVICE ||--o{ PROJECT_LOCATION : "guarda"
  PROJECT ||--o{ CHAT : "tem"
  CHAT ||--o{ EXECUTION : "contém"
  CHAT ||--o{ PATH_GRANT : "autoriza"
  DEVICE ||--o{ EXECUTION : "executa"
  AGENT_CONFIG ||--o{ EXECUTION : "usa"
  MODEL_PRICE ||--o{ EXECUTION : "precifica"
  EXECUTION ||--o{ EVENT : "registra"
  EXECUTION ||--o| APPROVAL : "decide"
  EXECUTION ||--o{ PATH_GRANT : "consome"

  USER {
    text id PK
    text email UK
    text google_sub UK
    text password_hash
    int failed_login_attempts
    datetime locked_until
    int session_version
    datetime created_at
    datetime updated_at
  }
  DEVICE {
    text id PK
    text user_id FK
    text name
    datetime created_at
    datetime updated_at
  }
  PROJECT {
    text id PK
    text owner_id FK
    text name
    datetime created_at
    datetime updated_at
  }
  PROJECT_LOCATION {
    text id PK
    text project_id FK
    text device_id FK
    text path
    datetime last_opened_at
    datetime created_at
    datetime updated_at
  }
  CHAT {
    text id PK
    text project_id FK
    text provider
    text title
    datetime created_at
    datetime updated_at
  }
  AGENT_CONFIG {
    text id PK
    text owner_id FK
    text name
    text provider
    text model
    text instructions
    int max_tokens
    decimal max_cost
    int max_iterations
    int max_active_seconds
    datetime created_at
    datetime updated_at
  }
  SETTING {
    text id PK
    text owner_id FK
    text key
    text value
    datetime created_at
    datetime updated_at
  }
  EXECUTION {
    text id PK
    text chat_id FK
    text agent_config_id FK
    text device_id FK
    text model_price_id FK
    text task
    text status
    text stop_reason
    int tokens_in
    int tokens_out
    int iterations
    int active_seconds
    decimal cost
    bool cost_measured
    datetime created_at
    datetime updated_at
  }
  EVENT {
    int id PK
    text execution_id FK
    int seq
    text type
    text payload
    datetime created_at
  }
  APPROVAL {
    text id PK
    text execution_id FK
    text decision
    text feedback
    text content_hash
    datetime created_at
  }
  PATH_GRANT {
    text id PK
    text chat_id FK
    text execution_id FK
    text path
    datetime consumed_at
    datetime created_at
  }
  MODEL_PRICE {
    text id PK
    text provider
    text model
    decimal input_price
    decimal output_price
    date valid_from
    datetime created_at
  }
```

### Entidades

| Entidade                   | Finalidade                                                                                                                    | Requisitos             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| user                       | Dono dos dados; Google ou email e senha                                                                                       | RF21, RF22             |
| device                     | Cada computador em que o app é usado                                                                                          | RF24                   |
| project / project_location | Um projeto; o caminho da pasta é guardado por computador                                                                      | RF01, RF04             |
| chat                       | Conversa com provedor fixo e várias tarefas                                                                                   | RF07, RF08, RF15       |
| agent_config               | Nome, modelo, instruções e limites (tokens, custo, iterações, tempo ativo)                                                    | RF05, RF12, RF13       |
| execution                  | Uma tarefa: computador, status, tokens, iterações, tempo ativo e custo                                                        | RF14, RF15             |
| event                      | Ações, respostas, erros e decisões em ordem, já redigidos. Append-only                                                        | RF14                   |
| approval                   | Decisão única (aprovar ou rejeitar, com comentário opcional) e hash do conjunto de alterações                                 | RF09, RF10, RN01       |
| path_grant                 | Caminho sensível autorizado **no chat**, antes de existir a execução; `execution_id` é preenchido quando a execução o consome | RF19, RF20, RN02, RN07 |
| model_price                | Preço por modelo e vigência                                                                                                   | RN04                   |
| setting                    | Limites padrão, arquivos sensíveis, imagem de toolchain do projeto, allowlist de extensões do editor                          | RF13, RF20, RN07       |

### Decisões de dados

- **`updated_at`** só no que pode ser alterado; event, approval, model_price têm só `created_at`. `path_grant` tem `consumed_at`.
- **Dono em toda consulta:** o usuário vem da sessão verificada, nunca da interface.
- **Senha:** `password_hash` opcional; a senha nunca é gravada.
- **RLS fechado:** toda tabela com RLS e sem privilégios para `anon` e `authenticated`.
- **Conteúdo de arquivos não vai para o banco:** só caminho, hash, tamanho e resumo. O patch fica em disco local.
- **Eventos redigidos:** o Redator roda sobre `payload` antes de qualquer gravação. Saída de comando truncada (proposta: 64 KB por comando).
- **Gravação de eventos:** em lote (a cada 500 ms ou 20 eventos), a partir de uma fila local em disco (journal). **Gravam de forma síncrona** apenas: início da execução, aprovação ou rejeição e aplicação. Se a conexão cair no meio da execução, ela continua por até 2 minutos usando o journal; depois é interrompida. Nada é aplicado enquanto houver eventos sem sincronizar. Sem conexão, **nenhuma execução nova inicia**.
- **Custo:** `cost` só é calculado quando o provedor informa tokens (`cost_measured = true`). Para o agente com conta Google, é provável que o consumo não seja informado; nesse caso o custo aparece como “não medido” e valem apenas os limites de iterações e tempo.
- **Cópia de trabalho:** disco local, fora do banco, apagada após a decisão. `node_modules` não é copiado e é instalado no contêiner (3.9).
- **Índices:** `project(owner_id)`, `chat(project_id, created_at)`, `execution(chat_id, created_at)`, `event(execution_id, seq)`, `approval(execution_id)`, `path_grant(chat_id, consumed_at)`.
- **Migração:** Prisma Migrate, aplicada de forma controlada (`DIRECT_URL`), nunca pela abertura do app.
- **Exportação do histórico:** JSON ou CSV, gerada pelo servidor local para o usuário logado. Já redigida; sem `password_hash`, sem `session_version`, sem eventos brutos. No CSV, células iniciadas por `=`, `+`, `-`, `@`, tab ou retorno recebem um apóstrofo à frente, contra injeção de fórmula.
- **Backup e disponibilidade:** conferir o plano do Supabase (backups e **pausa por inatividade**, que historicamente existe no plano gratuito; confirmar na documentação atual) e manter a exportação manual. O banco é dependência dura: se pausar, o app só oferece erro claro até reativar.
- **Conexões:** usar o pooler do Supabase para o app e a conexão direta só para migrações; validar o comportamento do Prisma com o pooler na PoC.

## 3.7 Design de Contratos e Interfaces

A plataforma **não expõe API HTTP a terceiros**. Contratos internos descritos em **JSON Schema** (`docs/contracts/`).

| Contrato                   | Entre                        | Formato                                                                                                                                 | Versionamento                                          |
| -------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| ProviderPort               | Core e adaptador de provedor | Interface TypeScript e eventos validados por schema                                                                                     | Mudança incompatível cria nova versão e novo adaptador |
| Interface e servidor local | UI e Core                    | Server Actions, rotas autenticadas e fluxo de eventos, com Zod                                                                          | Versão do app mais a versão do payload                 |
| FilePort                   | Core e adaptador de arquivos | Criar cópia, calcular hash, ler, comparar e aplicar                                                                                     | Versão da interface                                    |
| EditorPort                 | Core e Editor Host           | Subir e encerrar o editor, informar porta e token, consultar arquivos com alterações não salvas (extensão-ponte), abrir arquivo ou diff | Versão da interface                                    |
| SandboxPort                | Core e adaptador Docker      | Iniciar agente, encerrar, limites                                                                                                       | Versão da interface                                    |
| StoragePort                | Core e adaptador Prisma      | Gravar eventos em lote, gravar decisões, consultar com filtro de dono, exportar                                                         | Versão da interface                                    |
| VaultPort                  | Core e cofre                 | Guardar, ler, substituir e remover credencial                                                                                           | Versão da interface                                    |
| Esquema do banco           | Servidor local e PostgreSQL  | Schema e migrações do Prisma                                                                                                            | Uma versão do app só abre um esquema compatível        |

### Porta de provedor

O Core **não media** as ações do agente. O adaptador responde sozinho aos pedidos de permissão (aceita e registra). Por isso a porta só emite eventos:

```ts
interface ProviderPort {
  start(session: SessionConfig): AsyncIterable<ProviderEvent>;
  cancel(): Promise<void>;
}

type ProviderEvent =
  | { type: "message"; text: string }
  | { type: "action"; kind: "read" | "write" | "run"; target: string } // informativo, já realizado no contêiner
  | { type: "usage"; tokensIn?: number; tokensOut?: number } // o provedor pode não informar
  | { type: "error"; code: string }
  | { type: "end"; reason: "completed" | "cancelled" };
```

O adaptador ACP é o único módulo que conhece os nomes de métodos do ACP e roda no processo separado (3.3). O Core não oferece ao agente as capacidades de arquivo nem de terminal do cliente.

> **Por que não mediar cada ação:** há relatos de que o `agy acp` lê, grava e executa sem pedir permissão. A plataforma parte do princípio de que ele não pede.

### Tratamento de erros (mensagens genéricas, RNF14)

Todo erro exibido segue `{ code, cause, action }`, com estas regras:

- A **causa é genérica**: não revela caminhos, nomes, existência de conta, estado de bloqueio, mensagens do provedor ou do banco, nem trechos de stack.
- O **detalhe fica no log técnico local** (redigido), ligado ao `code` e ao identificador da execução.
- Erros de login usam **uma só mensagem**, para qualquer causa.

| Código             | Causa mostrada                                                       | Ação sugerida                                                                                      |
| ------------------ | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| AUTH_FAILED        | Não foi possível entrar                                              | Verificar os dados e tentar de novo, ou entrar com o Google                                        |
| PROVIDER_ERROR     | O provedor não respondeu                                             | Tentar de novo ou verificar a conexão                                                              |
| DOCKER_UNAVAILABLE | O ambiente isolado não está disponível                               | Iniciar o Docker e repetir                                                                         |
| EDITOR_UNAVAILABLE | O editor não está disponível                                         | Reabrir a aba Código; o restante do app continua funcionando                                       |
| LIMIT_REACHED      | Um limite da execução foi atingido                                   | Ajustar o limite ou dividir a tarefa                                                               |
| ACTION_BLOCKED     | A alteração não pôde ser aplicada                                    | Revisar a execução e tentar de novo                                                                |
| FILE_CHANGED       | O projeto mudou durante a execução                                   | Executar a tarefa de novo (os arquivos em conflito aparecem na tela de aprovação)                  |
| UNSAVED_FILES      | Há arquivos do resultado abertos no editor com alterações não salvas | Salvar ou descartar essas alterações e aprovar de novo (os arquivos aparecem na tela de aprovação) |
| STORE_UNAVAILABLE  | O histórico não pôde ser salvo                                       | Verificar a conexão; nada foi aplicado                                                             |
| SESSION_EXPIRED    | Sua sessão terminou                                                  | Entrar novamente                                                                                   |

O código de erro de login é o mesmo para e-mail inexistente, senha errada e conta bloqueada, e o tempo de resposta é equalizado (a verificação bcrypt roda mesmo se o usuário não existir).

## 3.8 Design de UX/UI

### Estrutura da tela

```text
┌──────────────────┬───────────────────────────────┬────────────────┐
│ [+ Novo Chat]    │ Projeto · Agente · Limite     │ Atividade      │
│ Chat             │                               │ · estado       │
│ Código           │ Conversa                      │ · custo        │
│ SubAgents        │                               │ · eventos      │
│ ...              │ Diff da execução              │                │
│                  │ [Aprovar tudo] [Rejeitar]     │                │
│ Settings         │ Mensagem...    [Interromper]  │                │
└──────────────────┴───────────────────────────────┴────────────────┘
```

A aba **Código** ocupa a área de conteúdo com o VS Code embutido.

### Menu lateral

Itens sem funcionalidade abrem uma tela com **“Em breve”**.

| Item                                                                              | No MVP   | Conteúdo                                                                                 | Fase |
| --------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------- | ---- |
| Login (antes do menu)                                                             | Funciona | Google ou email e senha                                                                  | MVP  |
| Novo Chat (botão)                                                                 | Funciona | Inicia chat com o provedor escolhido                                                     | MVP  |
| Chat                                                                              | Funciona | Conversa, diff, aprovação e interrupção                                                  | MVP  |
| Código                                                                            | Funciona | VS Code embutido, em tela própria                                                        | MVP  |
| Logs                                                                              | Funciona | Histórico de execuções, detalhe e erros                                                  | MVP  |
| Codeburn                                                                          | Funciona | Tokens e custo por execução                                                              | MVP  |
| Vault                                                                             | Funciona | Conexão da conta do agente, troca e remoção                                              | MVP  |
| Settings                                                                          | Funciona | Agente, limites, arquivos sensíveis, toolchain, extensões do editor, senha e diagnóstico | MVP  |
| SubAgents, Skills, Kanban, MCP Servers, Scheduler, Canais, Conhecimento, Pipeline | Em breve | —                                                                                        | 2    |
| Workflows Dinâmicos, Repositórios, Cérebro                                        | Em breve | —                                                                                        | 3    |

### Princípios

- Cada área na sua tela.
- O chat basta para o ciclo: pedir, revisar o diff, aprovar e interromper.
- O VS Code fica em tela própria e só é aberto quando o desenvolvedor quer ler ou editar algo no código.
- Aprovação nunca é ambígua: lista arquivos criados, alterados e apagados; aprovar e rejeitar têm o mesmo peso visual; rejeitar aceita comentário.
- Custo e limite sempre visíveis; “não medido” quando o provedor não informa.
- Interromper sempre ao alcance, inclusive por atalho.
- Sair do chat não interrompe a execução; o item Chat sinaliza aprovação pendente. Fechar o app em aprovação pendente **não perde** o resultado (3.5).
- Arquivos do diff abertos no editor com alterações não salvas são avisados na tela de aprovação.
- Um chat, um provedor; um chat, várias tarefas.
- Erros dizem uma causa genérica e a próxima ação.

### Telas e casos de uso

| Tela                              | Casos de uso                       | Requisitos                         |
| --------------------------------- | ---------------------------------- | ---------------------------------- |
| Login                             | Entrar com Google ou email e senha | RF21                               |
| Abrir projeto e recentes          | UC01                               | RF01, RF04                         |
| Código (VS Code embutido)         | Ler e editar o código do projeto   | RF02, RF03, RF17                   |
| Settings e Vault                  | UC02                               | RF05, RF06                         |
| Settings: definir ou trocar senha | Gerenciar a senha                  | RF22                               |
| Chat: conversa e tarefa           | UC03                               | RF08, RF12, RF13                   |
| Chat: diff e aprovação            | UC04                               | RF09, RF10, RF16, RF19, RF20, RF25 |
| Chat: interrupção                 | UC05                               | RF11                               |
| Logs e Codeburn                   | UC06                               | RF14, RF15                         |

### Login e senha

- O primeiro acesso é com o Google. Não há tela de cadastro.
- Depois de entrar, o desenvolvedor pode definir uma senha em Settings; sem senha, só o Google funciona.
- Recuperação: entra-se com o Google e define-se nova senha. Sem envio de email.
- Troca de senha incrementa `session_version`; sessões antigas são recusadas.
- Senha: mínimo de 12 caracteres e máximo de 72 bytes (limite do bcrypt).
- Falha de login mostra sempre a mesma mensagem (AUTH_FAILED).
- Como a senha é uma porta extra que o Google não exige, ela é **opcional** e protegida por bcrypt (custo 12), bloqueio temporário e mensagem única. Quem não definir senha não carrega esse risco.

### Estados a desenhar

Ocioso, preparando, executando, aguardando aprovação (inclusive recuperada ao reabrir), interrompendo, concluído, interrompido por limite, erro, “sem informação de consumo”, “Em breve”, falha de login, editor carregando e editor indisponível.

### Acessibilidade

- WCAG 2.2 AA nas telas próprias: contraste, teclado, foco visível, rótulos. O VS Code embutido segue a acessibilidade do próprio VS Code.
- No diff, adições e remoções marcadas por sinal além da cor.
- Aprovar, rejeitar e interromper com atalhos configuráveis.

### Validação com protótipo

- Protótipo de alta fidelidade do menu e das telas funcionais antes da UI própria.
- Teste de usabilidade cronometrado com o ciclo completo (abrir projeto, pedir tarefa, aprovar, interromper, consultar custo).
- **Critério de sucesso (proposta):** ciclo concluído em até 10 minutos na primeira vez e sem consultar documentação; cada erro mostra causa e ação.
- Revisão de design: ver o gate em 3.18.

**Conclusão:** A interface separa cada área, concentra o ciclo no chat e leva o VS Code embutido para uma tela própria.

## 3.9 Segurança e Modelagem de Ameaças

**Ativos:** código do projeto, sessão do agente, senha e hash, arquivos sensíveis, histórico e a máquina do desenvolvedor.

| Fronteira | Entre                                              | Nível de confiança                                                                                                 |
| --------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| F1        | Desenvolvedor e aplicativo                         | Confiável depois do login                                                                                          |
| F2        | Aplicativo e serviço de IA                         | Parcialmente confiável; recebe o que entra no contexto                                                             |
| F3        | Processo do adaptador ACP e o que sai do contêiner | **Não confiável** (parsing isolado em processo próprio)                                                            |
| F4        | Contêiner e máquina do desenvolvedor               | Não confiável                                                                                                      |
| F5        | Servidor local e Supabase/Google                   | Rede externa: TLS; credenciais só no servidor local                                                                |
| F6        | Editor Host (VS Code embutido) e o restante do app | **Parcialmente confiável**: roda extensões e escreve na pasta real; processo separado, sem banco, cofre nem Docker |

### Ameaças (STRIDE) e controles

| Ameaça                                                       | Tipo | Controle                                                                                                                                                 | Requisitos   |
| ------------------------------------------------------------ | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Força bruta de senha                                         | S    | Bloqueio temporário (proposta: 5 tentativas, 15 minutos); mensagem única; tempo equalizado                                                               | RNF12, RNF14 |
| Enumeração de contas ou do estado de bloqueio                | I    | Mesma resposta para qualquer falha de login                                                                                                              | RNF14        |
| Vazamento do hash da senha                                   | I    | bcrypt custo 12; RLS fechado; hash nunca enviado à interface nem exportado                                                                               | RN05, RNF13  |
| Sessão antiga após troca de senha                            | S    | `session_version` conferida no servidor                                                                                                                  | RNF12        |
| Arquivo alterado entre proposta e aplicação                  | T    | Hash dos arquivos do diff conferido antes de aplicar; aviso de arquivos com alterações não salvas no editor                                              | RF09         |
| Prompt injection em código, páginas ou MCPs                  | T, E | Contêiner sobre cópia e aprovação do resultado; não impede vazamento pela rede                                                                           | RN01         |
| Agente lê, grava ou executa sem pedir permissão              | E    | Só a cópia é montada; o projeto real nunca entra no contêiner                                                                                            | RF18, RNF05  |
| Sessão do `agy` lida por comando do agente                   | I    | Conta Google exclusiva do agente; sessão em `tmpfs`, só durante a execução; risco residual enquanto o contêiner está ativo                               | RNF04        |
| Código copiado enviado para fora                             | I    | Rede interna, proxy com allowlist, bloqueio de IP direto e DNS externo; registries só leitura. Risco residual em requisições legítimas                   | RF20, RNF05  |
| Segredo no histórico (saída de comando, mensagem)            | I    | Redator sobre todo `payload` antes de gravar; `.env` e arquivos sensíveis fora da cópia; segredos sem padrão seguem como risco residual                  | RN05, RF14   |
| Segredo gerado pelo agente no diff                           | I    | O scanner roda também sobre o diff antes da aprovação e destaca achados                                                                                  | RN07         |
| Link simbólico ou caminho malicioso                          | T, E | O Core recusa links e caminhos fora do projeto, e `.git`                                                                                                 | RN02         |
| Conteúdo malicioso no diff ou na resposta ataca a interface  | T, E | Texto puro; CSP restritiva; teste E2E com payload HTML                                                                                                   | RNF12        |
| Parser da saída do agente explorado                          | E    | Parsing em `utilityProcess` sem acesso a banco, cofre, Docker ou pasta real; validação Zod                                                               | RNF12        |
| Extensão maliciosa ou comprometida no VS Code embutido       | T, E | Allowlist de extensões de versão fixada; Workspace Trust ativo; Editor Host sem banco, cofre nem Docker; o agente nunca interage com o editor            | RNF12, RN06  |
| Editor Host alcançado por página ou processo local           | S, E | 127.0.0.1, porta aleatória, token de conexão por sessão, origem verificada; visão do editor sem preload e com navegação limitada à origem do Editor Host | RNF12        |
| Escrita do editor fora da pasta do projeto                   | T    | Editor aberto só na pasta do projeto, com Workspace Trust; links simbólicos e caminhos fora do projeto recusados pelo Core nas demais operações          | RN02         |
| Extensão-ponte usada para ler o que o editor não devia expor | I    | Ponte só informa arquivos com alterações não salvas e abre arquivo ou diff; sem canal de comando livre                                                   | RNF12        |
| Alteração sem rastro                                         | R    | Início, decisão e aplicação gravados de forma síncrona antes do efeito                                                                                   | RF14         |
| Segredos enviados ao provedor                                | I    | Scanner bloqueia padrões reconhecidos; inclusão exige `path_grant`                                                                                       | RF20, RN07   |
| Credencial lida do disco                                     | I    | Cofre do sistema em cada computador                                                                                                                      | RNF04        |
| Página ou processo local chama o servidor local              | S, E | 127.0.0.1, porta aleatória, sessão, CSRF, origem e CSP                                                                                                   | RNF12        |
| Acesso a dados pela API pública do Supabase                  | I    | RLS fechado; nenhuma chave do Supabase no app                                                                                                            | RNF13        |
| Loop do agente consome tempo                                 | D    | Limites a cada evento; interrupção                                                                                                                       | RF11 a RF13  |
| Comando pesado ou infinito                                   | D    | Timeout e limites de recursos (abaixo); descarte do contêiner                                                                                            | RF11, RF18   |
| Comando acessa host ou credenciais                           | E    | Contêiner endurecido, sem socket do Docker, só cópia e sessão temporária                                                                                 | RF18, RNF05  |
| Interface comprometida chega ao Node                         | E    | `contextIsolation`, sem `nodeIntegration`, sandbox, preload mínimo                                                                                       | RNF12        |

### Contêiner endurecido

| Item                 | Configuração                                                                |
| -------------------- | --------------------------------------------------------------------------- |
| Usuário              | Não root                                                                    |
| Capacidades          | `--cap-drop=ALL`, `no-new-privileges`, perfil seccomp padrão do Docker      |
| Sistema de arquivos  | Raiz somente leitura; `/work` (cópia) e `/tmp` com limite de tamanho        |
| Recursos (propostas) | CPU 2, memória 4 GB, processos 512, disco da cópia limitado; ajustar na PoC |
| Montagens            | Só a cópia e a sessão temporária. Sem socket do Docker, sem o projeto real  |
| Tempo                | Timeout total por execução e por comando                                    |

### Proteção contra prompt injection

Nenhum filtro garante que o agente não será enganado. A proteção limita o alcance de um agente enganado.

| Camada                  | Controle                                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| 1. Isolamento           | Contêiner endurecido sobre a cópia. O projeto real nunca é montado.                                |
| 2. Rede                 | Saída só por proxy com allowlist; sem rota direta à internet.                                      |
| 3. Cópia                | Ver “Cópia de trabalho”. Scanner antes da criação do contêiner.                                    |
| 4. Aprovação com alerta | O diff destaca arquivos de alto risco (lista abaixo). Links simbólicos e `.git` recusados.         |
| 5. Saída não confiável  | Mensagens, logs e diffs exibidos como texto puro e redigidos. Nada do agente vira comando no host. |

**Arquivos de alto risco no diff:** `.github/` e outros workflows de CI, scripts do `package.json`, hooks do Git e `.husky/`, `Dockerfile` e `.devcontainer/`, `.vscode/`, `.npmrc` e arquivos de configuração de pacotes, `.gitmodules`, `.gitattributes`, scripts de instalação, **mudanças de permissão** (por exemplo, arquivo que passa a executável) e **novas dependências** (alterações em dependências do `package.json` ou em lockfiles).

Com o VS Code embutido, `.vscode/` e `.devcontainer/` ganham peso: o editor lê essas pastas na pasta real (tarefas, configurações, extensões recomendadas). Por isso o diff que as toca é sempre destacado, e o Workspace Trust do editor impede que tarefas ou configurações do projeto rodem sem confirmação do desenvolvedor.

### Cópia de trabalho

Escopo único e sem ambiguidade: a cópia contém **a pasta do projeto indicada para o chat**, menos as exclusões padrão: `.git`, `node_modules`, builds, binários grandes e arquivos sensíveis ou com achado do scanner. Arquivos excluídos entram só por `path_grant`. Um `.agentignore` exclui caminhos de forma permanente.

### Rede do contêiner

Rede Docker `internal`, sem rota para a internet, com saída somente por um contêiner proxy. O proxy permite:

1. Domínios do provedor e do login do Antigravity, descobertos na PoC em modo de observação.
2. **Registries de pacotes** necessários ao projeto (por exemplo, npm), **somente com métodos de leitura (GET/HEAD)**, para que o agente instale dependências e rode testes. Os registries permitidos são configurados por projeto em Settings.

Todo o resto é recusado, inclusive IPs diretos e DNS externo (a resolução passa pelo proxy). Bloqueios são registrados. **Risco residual:** dados podem sair dentro de requisições legítimas ao provedor, e os registries, mesmo só leitura, são um canal estreito (por exemplo, nomes de pacotes). O risco é aceito e declarado.

O Editor Host **não** usa esta rede: ele roda no host, fora do contêiner. O acesso dele ao Open VSX é só para instalar extensões da allowlist.

**Toolchain por projeto:** a imagem base traz Node LTS e ferramentas comuns. O projeto pode escolher outra imagem em Settings (`toolchain`). O agente instala dependências dentro do contêiner, e o instalado some com ele. **Validação na PoC:** o agente instala, roda testes e valida o próprio trabalho com esta rede.

**Domínios do Google:** a allowlist pode incluir domínios do Google necessários ao login do `agy`. Como a sessão é legível pelo agente, a PoC valida se esses domínios abrem canal de saída (por exemplo, APIs da conta) e reduz a allowlist ao mínimo observado.

### Sessão do agente

- **Quem faz o login:** o desenvolvedor, uma vez, em Vault > “Conectar conta do agente”, usando uma **conta Google exclusiva do agente**, sem acesso a outros serviços.
- **Onde fica a original:** no **Cofre do sistema**, cifrada, em cada computador. Não é copiada para o banco.
- **Durante a execução:** o Core decifra e monta a sessão em `tmpfs` no contêiner; é apagada ao final.
- **O que o Vault guarda:** a sessão do agente e, no futuro, credenciais de outros provedores. A “chave do provedor” citada antes passa a ser **“credencial do agente”** (sessão Google do `agy`).
- **RNF04, redação proposta:** “Credenciais não são gravadas em texto puro em armazenamento persistente. Material temporário em memória ou `tmpfs` durante a execução é aceito e declarado como risco residual.”
- **Revogação:** revogar a conta exclusiva em caso de suspeita.
- **PoC:** confirmar que o `agy` autentica e retoma a conversa com sessão temporária. Se exigir persistência, reavaliar.

### Scanner de segredos

Roda antes da criação do contêiner sobre os arquivos que seriam copiados, e novamente sobre o diff antes da aprovação. Procura padrões de chaves, chaves privadas, strings de conexão e alta entropia (Gitleaks ou Secretlint; conferir a licença). Arquivo com achado fica fora da cópia e é listado; inclusão exige `path_grant` explícito. Risco residual: segredos sem padrão reconhecível.

### Proteção da interface local

Todo conteúdo do agente é não confiável. CSP restritiva, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, cookies `SameSite=Strict`, origem verificada nas Server Actions. No Electron, `setWindowOpenHandler` nega novas janelas e `will-navigate` limita a origem local.

```text
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{por-requisição}';
  style-src 'self' 'nonce-{por-requisição}';
  img-src 'self' data:;
  connect-src 'self';
  frame-ancestors 'none';
  object-src 'none';
  base-uri 'none';
  form-action 'self''
```

Em produção, sem `unsafe-inline` nem `unsafe-eval` na interface própria. O VS Code embutido **não** é carregado dentro dessa página: ele roda em uma `WebContentsView` separada, com a própria origem (127.0.0.1 na porta do Editor Host), sem preload e sem `nodeIntegration`, e com `will-navigate` e `setWindowOpenHandler` limitados a essa origem. A CSP do próprio openvscode-server é a do projeto upstream e deve ser conferida na PoC.

### Cadeia de suprimentos

- Versões fixadas, com análise de vulnerabilidades e inventário de licenças (RNF11).
- **openvscode-server e extensões:** versão do servidor e de cada extensão fixadas; extensões só da allowlist, baixadas do Open VSX; revisão mensal junto das demais versões.
- O Docker é pré-requisito, não componente embutido.

**Conclusão:** O projeto real fica protegido contra escrita não aprovada do agente. O ponto mais frágil continua sendo o vazamento pela rede permitida, declarado como risco residual. O editor embutido adiciona uma superfície (extensões e servidor local) que é contida por processo separado, allowlist e Workspace Trust.

## 3.10 Resiliência e Escalabilidade

### Falha de dependências

| Dependência                          | Se falhar               | Comportamento projetado                                                                                                                    |
| ------------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Provedor de IA                       | Sem resposta ou erro    | Timeout de 45 s, até 2 tentativas (RNF06); depois erro genérico com ação                                                                   |
| Processo do agente                   | Encerra inesperadamente | Execução com erro; contêiner encerrado; nada aplicado                                                                                      |
| Processo do adaptador ACP            | Cai                     | Execução com erro; reinício na próxima                                                                                                     |
| Editor Host                          | Cai ou não sobe         | Aba Código mostra EDITOR_UNAVAILABLE com a ação de reabrir; chat, aprovação e aplicação seguem (a aplicação usa só a conferência por hash) |
| Open VSX                             | Indisponível            | Extensões já instaladas continuam; novas não instalam                                                                                      |
| Docker                               | Indisponível            | Nenhuma execução inicia                                                                                                                    |
| Supabase ou internet                 | Sem conexão             | Sem login novo nem execução nova. Execução em andamento segue até 2 min pelo journal local, depois é interrompida                          |
| Google OAuth                         | Indisponível            | Login por senha continua para quem a definiu; sessão válida continua                                                                       |
| Cofre                                | Indisponível            | Execuções que exigem a sessão do agente não iniciam                                                                                        |
| App fechado em `AguardandoAprovacao` | Reabertura              | Estado e patch recuperados do disco; decisão continua possível                                                                             |
| App fechado em `EmExecucao`          | Reabertura              | Execução marcada como interrompida; contêineres órfãos removidos                                                                           |
| App fechado com o editor aberto      | Reabertura              | Editor Host encerrado com o app; o que não foi salvo no editor segue a política do próprio VS Code                                         |

### Pontos únicos de falha

1. **Processo principal do Electron:** aceito no MVP.
2. **Guard:** único **de propósito**, falhando fechado.
3. **Provedor único:** risco aceito; a porta permite trocar.
4. **Supabase:** dependência dura (pausa por inatividade, limites do plano); a exportação manual protege contra perda. A decisão de exigir internet (ADR 010) é consciente.

### Carga de referência: 1 execução ativa por vez

| Cenário                               | Efeito                          | Preparação                                                      |
| ------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| 10x execuções no histórico            | Listagem mais lenta             | Índices e paginação                                             |
| 10x eventos por execução              | Gravação e renderização pesadas | Gravação em lote; lista virtualizada                            |
| 10x saída de comando                  | Memória e banco crescem         | Truncamento e fluxo                                             |
| Diffs muito grandes                   | Chat mais lento                 | Trechos recolhidos e renderização sob demanda                   |
| Projeto muito grande aberto no editor | Memória e CPU do Editor Host    | Limites do processo; o editor é opcional para o ciclo principal |
| 10x execuções simultâneas             | Fora do MVP                     | Fase 3                                                          |

## 3.11 Observabilidade e Infraestrutura

| Pilar    | Definição                                                                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logs     | **Histórico de execuções** (Supabase) e **log técnico** local (JSON, rotação). Ambos redigidos e sem credenciais. O Editor Host grava só o log de ciclo de vida (subiu, caiu, porta, versão) no log técnico |
| Métricas | Locais: tempo das interações (p95), latência do provedor, tokens, início do contêiner, início do Editor Host, falhas                                                                                        |
| Traces   | Identificador da execução liga os eventos; OpenTelemetry adiado                                                                                                                                             |
| Alertas  | Notificações locais: limite atingido, erro de provedor, Docker indisponível, editor indisponível, aprovação pendente                                                                                        |

Diagnóstico em Settings. Runbooks (a escrever): Docker não inicia, erro de autenticação do provedor, execução travada, contêiner órfão, banco pausado, Editor Host não sobe.

**Infraestrutura:** imagem do contêiner e do proxy versionadas; instalador Windows por script com versões fixadas (inclui openvscode-server e extensões da allowlist); integração contínua com build, testes e análise de dependências.

**Nota de privacidade:** o app envia ao **Supabase** o histórico redigido (decisão aceita) e ao **provedor de IA** o código da cópia. O Editor Host só acessa o Open VSX para instalar extensões. A frase “sem enviar dados para fora” não se aplica; a regra é “nada sai além destes destinos, e segredos reconhecíveis são redigidos”.

## 3.12 Estratégia de Testes do Design

| Tipo                | O que verifica                                                                                                                                                                                                                                                                                           | Como                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Unitário            | Guard, limites, custo, hash, arquivos sensíveis, comparação da cópia, Redator                                                                                                                                                                                                                            | Vitest, cobertura obrigatória de RN01 a RN07 |
| Autenticação        | Senha certa e errada, usuário sem senha, bloqueio, troca, sessão invalidada, **mensagem idêntica em todas as falhas**                                                                                                                                                                                    | Vitest                                       |
| Autorização         | Sem sessão; acesso a registro de outro usuário                                                                                                                                                                                                                                                           | Vitest                                       |
| Contrato            | ProviderPort, FilePort, EditorPort, SandboxPort, StoragePort, VaultPort                                                                                                                                                                                                                                  | Mesma suíte no simulado e no real            |
| Integração          | Core com PostgreSQL de teste, arquivos e Docker; adaptador ACP; Editor Host com a extensão-ponte                                                                                                                                                                                                         | Vitest                                       |
| Segurança           | Força bruta; link simbólico; caminho fora da pasta; arquivo sensível na cópia; conexão a domínio, IP e DNS não autorizados; credencial e segredo em log e evento; exportação CSV com fórmulas; Editor Host sem token ou de outra origem; extensão fora da allowlist; Workspace Trust ativo               | Testes dedicados                             |
| Escape do contêiner | Tentar acessar socket do Docker, montar `/proc` ou dispositivos, ganhar privilégio, escrever fora de `/work`, estourar CPU, memória, processos e disco                                                                                                                                                   | Roteiro automatizado na imagem real          |
| E2E da aprovação    | Fluxo completo; diff com payload HTML renderizado como texto; página externa tentando embutir a interface em `iframe` (clickjacking); recuperação do patch ao reabrir; aplicação com o editor aberto e arquivo do diff com alterações não salvas (UNSAVED_FILES); aplicação com o Editor Host fora do ar | Playwright                                   |
| Desempenho          | Interações p95 abaixo de 1 s; início do Editor Host                                                                                                                                                                                                                                                      | Medição automatizada (RNF01, RNF02)          |
| Resiliência         | Falha do provedor, Docker, banco, Google, cofre, Editor Host; queda do app em aprovação pendente                                                                                                                                                                                                         | Injeção de falhas                            |
| Aceitação           | Ciclo completo do MVP, incluindo ler e editar código no VS Code embutido                                                                                                                                                                                                                                 | Roteiro manual e uso real                    |

## 3.13 Estimativa de Custos

| Item                  | Natureza | Estimativa                                                                                                                                          |
| --------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospedagem            | Fixo     | App: zero. Banco: verificar limites, backups e pausa por inatividade do plano do Supabase                                                           |
| Componentes embutidos | Fixo     | Zero: open source (RNF11). Conferir a licença do openvscode-server e de cada extensão da allowlist                                                  |
| Docker                | Fixo     | Verificar a licença para uso pessoal                                                                                                                |
| Provedor de IA        | Variável | O teto financeiro só vale quando o provedor informar consumo. Com conta Google, vale o teto de iterações e tempo; o custo aparece como “não medido” |
| Disco                 | Variável | Imagem, cópia, patches e instalação do editor com extensões; medir na PoC                                                                           |
| Manutenção            | Tempo    | **Maior** com o editor embutido: acompanhar versões do openvscode-server, do Open VSX e da extensão-ponte; revisão mensal das versões fixadas       |

## 3.14 Decisões de Arquitetura (ADRs)

**Pergunta:** Quais decisões são difíceis de reverter e estão registradas?

Cada ADR é um arquivo em `docs/adr/NNNN-titulo.md`, com contexto, alternativas, decisão, consequências e status.

| ADR | Decisão                                                                            | Alternativas                                                                   | Consequências                                                                                                            | Status               | Reversão |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | -------------------- | -------- |
| 001 | Monolito modular em Electron                                                       | Microsserviços; backend e web; extensão do VS Code                             | Menos partes móveis                                                                                                      | Aceita               | Difícil  |
| 002 | VS Code embutido via openvscode-server, em aba própria                             | Monaco puro; fork do Code - OSS; VS Code desktop                               | Reuso de extensões; depende do caminho no Windows                                                                        | Aceita, com ressalva | Difícil  |
| 003 | Porta de provedor e adaptador ACP, sem mediar cada ação                            | SDK direto; CLI; mediar por `session/request_permission`                       | Troca por adaptador; depende do ACP                                                                                      | Proposta (PoC)       | Média    |
| 004 | Guard como ponto único para tudo que afeta o projeto, com falha fechada            | Verificações espalhadas                                                        | Segurança auditável                                                                                                      | Aceita               | Média    |
| 005 | Agente e comandos em contêiner por execução, sobre uma cópia do projeto            | Agente no host; montar o projeto real                                          | Isolamento sem depender do agente; exige Docker em toda execução                                                         | Proposta (PoC)       | Difícil  |
| 006 | SQLite local                                                                       | JSON; banco de servidor                                                        | Não atende o uso em dois computadores                                                                                    | Substituída pela 010 | Difícil  |
| 007 | Credenciais no cofre do sistema                                                    | Arquivo cifrado; variável de ambiente                                          | Sem texto puro em disco                                                                                                  | Proposta             | Fácil    |
| 008 | Contratos internos versionados                                                     | Contratos implícitos                                                           | Compatibilidade verificável                                                                                              | Aceita               | Fácil    |
| 009 | Diff e aprovação da execução inteira na interface própria; aplicação pelo Core     | Aprovar ação por ação; aprovar arquivo por arquivo                             | Fluxo simples e consistente; rejeitar descarta tudo                                                                      | Aceita               | Média    |
| 010 | PostgreSQL no Supabase com Prisma                                                  | SQLite local; SQLite com sincronização própria                                 | Mesmo histórico nos dois; exige internet                                                                                 | Aceita               | Difícil  |
| 011 | Auth.js (JWT) com Google OAuth e email/senha; senha definida após login com Google | Só Google; cadastro aberto com verificação por email; Supabase Auth; sem login | Dois métodos para a mesma conta, sem serviço de email; o banco passa a guardar hash de senha; login em desktop a validar | Proposta (PoC)       | Média    |
| 012 | Next.js como interface e servidor local dentro do Electron                         | Exportação estática com IPC; React puro                                        | Permite Auth.js e Server Actions; um servidor local a proteger                                                           | Proposta (PoC)       | Difícil  |

**Conclusão:** As ADRs 001, 002, 010 e 012 são as mais caras de reverter. As ADRs 003, 005, 007, 011 e 012 dependem da PoC.

## 3.15 Achados do Design e Questões em Aberto

**Pergunta:** O que precisa voltar à Fase 02 ou ser validado na PoC?

### Achados que voltam para a Fase 02

| Achado                                                                 | Requisito afetado      | Proposta                                                                                                                                                                                              |
| ---------------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O diff e a aprovação passam para o chat, ao fim da execução            | RF09, RF10, RF16       | Reescrever: o resultado inteiro é aprovado ou rejeitado na interface própria                                                                                                                          |
| Comandos do agente rodam sem aprovação, no contêiner                   | RN01                   | Reescrever: nenhuma alteração chega ao projeto sem aprovação                                                                                                                                          |
| Arquivo sensível e caminho extra são autorizados antes da execução     | RF19, RF20             | Reescrever o momento da autorização                                                                                                                                                                   |
| O menu completo entra no MVP, com itens sem funcionalidade             | Escopo do MVP          | Registrar o menu e as telas "Em breve" como requisito de navegação                                                                                                                                    |
| O tempo limite deve contar a espera pela aprovação?                    | RF13                   | Contar só o tempo ativo                                                                                                                                                                               |
| Editor Host em WSL2 muda o terminal do usuário                         | RN06, RF03, RNF09      | Reescrever RN06 conforme a opção de 3.3                                                                                                                                                               |
| Execuções simultâneas não definidas                                    | Metas da Fase 01       | Uma execução ativa por vez                                                                                                                                                                            |
| Log sem conteúdo de arquivos                                           | RF14, RNF13            | Registrar caminho, hash e resumo                                                                                                                                                                      |
| O histórico passa para a nuvem                                         | RNF13                  | Reescrever: dados vão para o provedor de IA e para o Supabase                                                                                                                                         |
| Login com Google ou com email e senha                                  | Requisito novo         | Incluir autenticação no MVP, com definição e troca de senha                                                                                                                                           |
| Uso em dois computadores                                               | Escopo                 | Incluir como requisito                                                                                                                                                                                |
| Rede do contêiner pode vazar código e a sessão do agente               | RF18, RNF05            | Registrar o risco aceito                                                                                                                                                                              |
| Segredos em arquivos comuns não são detectados                         | RF20, RN07             | Aviso ao desenvolvedor                                                                                                                                                                                |
| Credencial do agente no lugar de chave de API (decidido em 19/12/2026) | RF06                   | Reescrever: conectar, substituir e remover a credencial do agente, conforme o provedor                                                                                                                |
| Rejeitar com comentário (decidido em 19/12/2026)                       | RF26 (novo, Desejável) | Incluir como requisito; a aplicação parcial por arquivo fica fora do MVP                                                                                                                              |
| Arquivos de alto risco no diff (decidido em 19/12/2026)                | RF27 (novo, Essencial) | Exigir segunda confirmação explícita para `.vscode/`, scripts do `package.json`, hooks do Git e CI                                                                                                    |
| Mensagens de erro (decidido em 19/12/2026)                             | RNF14 (novo)           | Erros genéricos para quem usa; detalhes só no log técnico                                                                                                                                             |
| Rede do contêiner (decidido em 19/12/2026)                             | RNF15 (novo)           | Saída só pelo proxy com lista de domínios, com o risco residual declarado                                                                                                                             |
| Aparência do editor embutido (decidido em 19/12/2026)                  | RF28 (novo, Essencial) | O tema, a fonte, o tamanho da letra e a aparência do terminal do VS Code do desenvolvedor são aplicados no editor embutido e mantidos depois de fechar e reabrir o app; validar no protótipo 3 da PoC |

### Questões em aberto

- **Arquivo com edição não salva no VS Code:** o hash confere apenas o disco. É preciso definir o que acontece quando o Core grava um arquivo que está aberto com alterações não salvas.
- **Continuidade do chat:** confirmar que o `agy` retoma a conversa em um contêiner novo.

### Validações para a PoC

| Validação                                                                                                                                                                                                                                           | Decide                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| O `agy` roda no contêiner Linux, faz login e altera a cópia; validar a sessão temporária                                                                                                                                                            | ADR 003, ADR 005            |
| A sessão temporária permite autenticar o `agy`; confirmar separadamente como a conversa é retomada                                                                                                                                                  | ADR 005, RF08               |
| Como rodar o openvscode-server no Windows e com qual desempenho; validar modo somente leitura                                                                                                                                                       | ADR 002, RN06, RNF01, RNF09 |
| Tempo de criar a cópia e subir o contêiner a partir do Windows                                                                                                                                                                                      | ADR 005, RNF01              |
| O cofre do sistema é acessível pelo Electron no Windows                                                                                                                                                                                             | ADR 007, RNF04              |
| Encerrar o contêiner para o agente e os comandos                                                                                                                                                                                                    | RF11, RNF03                 |
| O login do Google, que precisa ser feito no navegador do sistema, vira sessão do Auth.js na janela do app                                                                                                                                           | ADR 011                     |
| O Next.js roda empacotado dentro do Electron, em porta fixa para o retorno do Google                                                                                                                                                                | ADR 012                     |
| A rede do contêiner bloqueia domínio externo, IP direto e DNS externo; só permite destinos autorizados                                                                                                                                              | ADR 005                     |
| A cópia mínima exclui `.git`, binários grandes, `node_modules`, builds e arquivos sensíveis                                                                                                                                                         | ADR 005                     |
| O scanner bloqueia um arquivo de teste com segredo reconhecido; inclusão exige autorização explícita                                                                                                                                                | ADR 004, ADR 005            |
| O Editor Host abre em somente leitura e não instala extensões fora da lista aprovada                                                                                                                                                                | ADR 002                     |
| O tema, a fonte e as configurações de aparência do VS Code do desenvolvedor aparecem iguais no editor embutido e continuam iguais depois de fechar e reabrir o app, com porta aleatória e com porta fixa; o tema e as extensões existem no Open VSX | ADR 002, RF28               |

### Riscos novos para o registro da Fase 01

| Risco                                      | Tratamento                                                                                                                         |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Agente age sem pedir permissão             | Contêiner sem privilégios sobre cópia mínima; aprovação integral do resultado                                                      |
| Vazamento pela rede do contêiner           | Rede interna com proxy e allowlist; bloquear IP e DNS externos; testar na PoC. Risco residual em requisições legítimas ao provedor |
| Editor Host sem caminho estável no Windows | Opções A, B e C; o fluxo do agente não é afetado                                                                                   |
| Manutenção maior que o tempo disponível    | Revisão mensal e escopo do MVP                                                                                                     |

## 3.16 Perguntas de Qualidade e Confiabilidade

**Pergunta:** As perguntas do guia da fase têm resposta com evidência?

| Pergunta                                     | Resposta                                                                                                         | Evidência ou pendência               |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| A arquitetura atende a cada RNF?             | Parcial: RNF01, RNF05, RNF09, RNF10 e RNF12 dependem de prova                                                    | 3.4, 3.9, 3.10 e 3.17                |
| Decisões difíceis de reverter estão em ADRs? | ADR 001, 002 e 010 aceitas; 003, 005, 011 e 012 propostas                                                        | 3.14                                 |
| Qual é o ponto único de falha?               | Processo principal do Electron, Guard e Supabase                                                                 | 3.10                                 |
| O que acontece quando cada dependência cai?  | Comportamento definido                                                                                           | 3.10                                 |
| E com 10x mais carga?                        | Histórico e eventos absorvidos                                                                                   | 3.10                                 |
| Fizemos modelagem de ameaças?                | Sim, com STRIDE                                                                                                  | 3.9; falta revisão por um par        |
| Os contratos estão definidos e versionados?  | Sim, em desenho; esquemas por escrever                                                                           | 3.7                                  |
| Há opção mais simples?                       | Monolito, sem OpenTelemetry e sem simultaneidade. O contêiner é a complexidade mais cara, justificada pelo risco | 3.3, 3.11 e 3.14                     |
| Como observaremos o sistema?                 | Histórico, log técnico, métricas, alertas e Diagnóstico                                                          | 3.11                                 |
| O design foi revisado e testado?             | Não ainda                                                                                                        | Revisão por um par e protótipo (3.8) |
| O custo foi estimado?                        | Sim, qualitativamente                                                                                            | 3.13                                 |

**Conclusão:** As respostas "Parcial" e "Não" viram os itens pendentes do Quality Gate.

## 3.17 Rastreabilidade

**Pergunta:** Cada requisito está atribuído a um componente?

| Componente                     | Requisitos funcionais                     | Regras            | Não funcionais       |
| ------------------------------ | ----------------------------------------- | ----------------- | -------------------- |
| Shell                          | RF01                                      | —                 | RNF09, RNF12         |
| UI                             | RF05, RF08 a RF10, RF15, RF16, RF26, RF27 | RN01              | RNF03, RNF08, RNF14  |
| Core                           | RF08, RF11, RF13                          | RN03              | RNF03, RNF06         |
| Guard                          | RF09, RF10, RF12, RF13, RF19, RF20, RF27  | RN01 a RN03, RN07 | RNF05                |
| Custos                         | RF12                                      | RN04              | RNF02                |
| Adaptador ACP e porta          | RF07, RF08                                | —                 | RNF06, RNF07         |
| Porta de arquivos              | RF09, RF16                                | RN02              | RNF01                |
| Adaptador Docker               | RF11, RF18, RF19                          | RN02, RN06        | RNF05, RNF15         |
| Editor Host e extensão interna | RF01 a RF04, RF17, RF28                   | RN06              | RNF01, RNF09 a RNF12 |
| Cofre                          | RF06                                      | RN05              | RNF04                |
| Armazenamento e log            | RF14, RF15                                | RN04, RN05        | RNF02, RNF13         |
| Autenticação                   | Requisito novo (Fase 02)                  | RN05              | RNF12, RNF13         |

**Conclusão:** Todos os requisitos do MVP têm componente responsável.

## 3.18 Controle de Mudanças e Quality Gate

### Controle de mudanças

**Pergunta:** Como o design muda sem perder o controle?

- Mudança de arquitetura exige uma nova ADR ou alteração de status. ADR substituída é marcada, e o ID não é reaproveitado.
- Diagramas ficam versionados no repositório e são revisados junto com a mudança.
- Mudança que altera requisito volta à Fase 02 e gera nova versão do documento.

| Versão | Data           | Mudança                                                                                                                                                                   | Motivo                                                                                |
| ------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 0.1    | 17/12/2026     | Primeiro rascunho: seções 3.1 a 3.18 e ADRs 001 a 008                                                                                                                     | Fase 02 concluída (versão 0.4)                                                        |
| 0.2    | 17/12/2026     | Menu lateral com áreas separadas e telas "Em breve"; VS Code em aba própria; diff e aprovação no chat; porta de arquivos; ADR 009                                         | Definição da interface. Altera o RF16 e o escopo de navegação do MVP                  |
| 0.3    | 17/12/2026     | Entidade de chat no modelo de dados                                                                                                                                       | Cada tarefa é uma execução                                                            |
| 0.4    | 17/12/2026     | Stack definida; Supabase no lugar do SQLite; Google OAuth; usuário, dispositivo e updated_at; ADRs 010 a 012                                                              | Mesmo histórico em dois computadores                                                  |
| 0.5    | 17/12/2026     | Login com email e senha além do Google; campos de senha e bloqueio no usuário; revisão da ADR 011                                                                         | Ter um segundo método de entrada                                                      |
| 0.6    | 17/12/2026     | Agente no contêiner sobre uma cópia; aprovação da execução inteira; ADRs 003, 004, 005 e 009                                                                              | Não depender de o agente pedir permissão                                              |
| 0.7    | 18/12/2026     | Rede restrita por proxy, cópia mínima, sessão temporária, scanner de segredos, Editor Host somente leitura, proteção contra prompt injection, CSP e exportação CSV segura | Incorporar os controles de segurança e validações definidos na revisão da arquitetura |
| 0.8    | Não registrada | VS Code embutido trocado por um Monaco somente leitura                                                                                                                    | Não registrado                                                                        |
| 0.9    | 18/12/2026     | VS Code embutido (openvscode-server) de volta ao MVP                                                                                                                      | Decisão do desenvolvedor                                                              |
| 0.10   | 19/12/2026     | Seções 3.14 a 3.18 recuperadas do histórico local e atualizadas; RF06, RF26, RF27, RNF14 e RNF15 registrados em 3.15 e 3.17                                               | Revisão do design e decisões de 19/12/2026                                            |
| 0.11   | 19/12/2026     | RF28 (aparência do editor embutido) registrado em 3.15, 3.17 e nas validações da PoC                                                                                      | Garantir que o tema e as configurações do VS Code do desenvolvedor sejam respeitados  |

### Quality Gate

**Pergunta:** Os critérios de saída da fase estão atendidos?

| Critério de saída                               | Situação | Evidência ou pendência                                                                                                  |
| ----------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Design review com pares e partes interessadas   | Pendente | Registrar revisão por um par                                                                                            |
| Arquitetura atende aos RNF, com evidência       | Parcial  | RNF01, RNF05, RNF09, RNF10 e RNF12 dependem da PoC                                                                      |
| Threat model concluído e riscos tratados        | Parcial  | Rede do contêiner e sessão do agente dependem da PoC                                                                    |
| Contratos e modelo de dados aprovados           | Parcial  | Faltam os esquemas em `docs/contracts/` e a aprovação                                                                   |
| Estratégia de testes e observabilidade definida | Atendido | 3.11 e 3.12                                                                                                             |
| Requisitos alterados refletidos na Fase 02      | Pendente | RN01, RF06, RF09, RF10, RF16, RF19, RF20, RF26, RF27, RF28, RNF13, RNF14, RNF15, login, dois computadores e menu (3.15) |

**Conclusão:** A fase só avança quando os itens pendentes forem resolvidos ou aceitos de forma explícita. A sequência recomendada é atualizar a Fase 02, executar as validações da seção 3.15 na PoC, fechar as ADRs 003, 005, 007, 011 e 012, e só então iniciar a implementação.
