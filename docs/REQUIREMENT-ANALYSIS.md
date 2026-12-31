# Fase 02 — Análise de Requisitos

## 2.1 Objetivo

A ideia desta fase é transformar o escopo definido na Fase 01 em **requisitos claros, priorizados e verificáveis**, que orientem a arquitetura, a implementação e os testes.

O detalhamento se concentra no **MVP**: entrar no aplicativo, abrir um projeto, pedir uma tarefa a um agente, revisar o resultado e saber quanto custou.

### Justificativa

Sem requisitos definidos, o projeto fica mais exposto ao **crescimento do escopo** e ao retrabalho, riscos já apontados na Fase 01. As fases posteriores ao MVP ficam registradas em alto nível e serão detalhadas quando começarem.

### Glossário

Além dos termos da Fase 01:

| Termo                   | Definição adotada no projeto                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Requisito funcional     | O que a plataforma deve fazer.                                                             |
| Requisito não funcional | Qualidade ou limite que a plataforma deve respeitar.                                       |
| Regra de negócio        | Condição que vale em qualquer fluxo.                                                       |
| Execução                | Uma tarefa pedida ao agente, do pedido à decisão sobre o resultado ou ao encerramento.     |
| Diff                    | Comparação entre o conteúdo atual e o proposto de um arquivo.                              |
| Code - OSS              | Código aberto do VS Code, base de produtos como o próprio VS Code e forks.                 |
| openvscode-server       | Servidor open source que executa o VS Code (Code - OSS) e o expõe a uma janela web.        |
| Open VSX                | Repositório aberto de extensões compatíveis com o VS Code.                                 |
| Extensão interna        | Extensão do VS Code embutida na plataforma, que serve de ponte com o aplicativo.           |
| ACP                     | Protocolo pelo qual aplicativos de terceiros controlam um agente, como o Antigravity.      |
| Contêiner               | Ambiente isolado (Docker) em que rodam o agente e os comandos dele.                        |
| Cópia de trabalho       | Cópia do projeto, sem arquivos sensíveis, onde o agente trabalha dentro do contêiner.      |
| Caminho autorizado      | Caminho fora da pasta do projeto liberado pelo desenvolvedor para uma única execução.      |
| Arquivo sensível        | Arquivo que tende a conter segredos ou dados pessoais, como `.env`, chaves e certificados. |
| Rastreabilidade         | Ligação entre objetivo, caso de uso, requisito, regra e critério de aceitação.             |

## 2.2 Levantamento de Requisitos

**Pergunta:** De onde vêm os requisitos?

- **Planejamento:** objetivo, escopo, riscos e metas de qualidade da Fase 01.
- **Necessidades do desenvolvedor:** dificuldades observadas na própria rotina, como usar o VS Code com as extensões habituais sem depender dele aberto, e usar a plataforma em dois computadores.
- **Análise de alternativas:** lacunas encontradas ao testar ferramentas existentes na PoC.
- **Protótipo:** validação dos pontos de maior risco: extensões no Open VSX, integração visual, Antigravity via ACP e isolamento no Windows. Como o desenvolvedor é também o usuário, o protótipo da PoC é a validação com usuário real.
- **Qualidades e privacidade:** checklist de qualidades (ISO 25010) e análise dos dados tratados (LGPD).
- **Design (Fase 03):** achados do desenho da arquitetura que alteram requisitos.

**Conclusão:** Os requisitos atuais derivam do planejamento, das decisões de formato e dos achados do design, e serão revisados com os resultados da PoC.

## 2.3 Atores e Casos de Uso

**Pergunta:** Quem interage com a plataforma e para quê?

- **Desenvolvedor:** único ator humano; configura, solicita, aprova e acompanha.
- **Provedor de IA:** ator externo que executa o agente. No primeiro provedor (Antigravity), a plataforma o controla via ACP.
- **Google:** ator externo que autentica o desenvolvedor no login com Google.

| ID   | Caso de uso                   | Resultado esperado                                          |
| ---- | ----------------------------- | ----------------------------------------------------------- |
| UC01 | Abrir projeto local           | Arquivos visíveis e editáveis no VS Code embutido           |
| UC02 | Configurar agente             | Agente pronto para uso, com credenciais conforme o provedor |
| UC03 | Pedir tarefa ao agente        | Alterações feitas em uma cópia do projeto                   |
| UC04 | Revisar e aprovar o resultado | Só o que foi aprovado chega ao projeto                      |
| UC05 | Interromper execução          | Agente para e o estado é registrado                         |
| UC06 | Consultar histórico           | Log, tokens, custo e erros por execução                     |
| UC07 | Entrar e gerenciar a senha    | Acesso com Google ou com email e senha                      |

### Fluxo principal

1. O desenvolvedor entra com o Google ou com email e senha.
2. O desenvolvedor abre o projeto (VS Code embutido).
3. O desenvolvedor descreve a tarefa.
4. A plataforma cria a cópia de trabalho, sem os arquivos sensíveis, e inicia o agente no contêiner.
5. O agente lê, altera e executa comandos dentro do contêiner, sem aprovação a cada ação.
6. Ao terminar, a plataforma exibe no chat o diff de todas as alterações.
7. O desenvolvedor aprova ou rejeita o resultado inteiro.
8. A plataforma grava no projeto o que foi aprovado e exibe o resumo, os tokens e o custo.

### Fluxos de exceção

- **Credenciais inválidas:** o acesso é negado com uma mensagem genérica.
- **Excesso de tentativas de senha:** o login por senha é bloqueado temporariamente.
- **Falha ou timeout do provedor:** o erro é exibido e registrado, e nada é aplicado.
- **Limite atingido:** a execução é interrompida, e nada é aplicado.
- **Resultado rejeitado:** o projeto fica igual, e o agente é avisado na próxima execução do chat.
- **Caminho fora do projeto:** não entra no contêiner, salvo autorização explícita antes do início da execução.
- **Arquivo sensível:** fica fora da cópia, salvo autorização explícita antes do início da execução.
- **Arquivo do diff modificado durante a execução:** nada é aplicado e os arquivos em conflito são listados na tela de aprovação, com a opção de executar de novo. Edições em outros arquivos não impedem a aplicação.
- **Contêiner indisponível:** a execução não inicia e o erro é exibido.
- **Sem conexão com o banco:** nenhum login nem execução nova.
- **Provedor sem informação de consumo:** a execução segue apenas com os limites de iterações e tempo, e o histórico registra que o custo não pôde ser medido.

**Conclusão:** O fluxo principal cobre o ciclo do MVP, com o desenvolvedor no controle de tudo o que chega ao projeto.

## 2.4 Requisitos Funcionais

**Pergunta:** O que a plataforma deve fazer?

Prioridades: **Essencial** (sem ele não há MVP) e **Desejável** (pode ser adiado).

Os requisitos marcados como **reutilizar** são atendidos pelo VS Code embutido e não exigem desenvolvimento próprio, apenas integração e verificação.

### MVP

| ID   | Requisito                                                                                                                 | Caso de uso | Prioridade |
| ---- | ------------------------------------------------------------------------------------------------------------------------- | ----------- | ---------- |
| RF01 | Abrir uma pasta local e navegar pelos arquivos (reutilizar o VS Code embutido)                                            | UC01        | Essencial  |
| RF02 | Criar, editar, salvar, renomear e excluir arquivos (reutilizar)                                                           | UC01        | Essencial  |
| RF03 | Oferecer terminal integrado na pasta do projeto (reutilizar)                                                              | UC01        | Essencial  |
| RF04 | Listar projetos recentes (reutilizar)                                                                                     | UC01        | Desejável  |
| RF05 | Configurar nome, modelo e instruções do agente, conforme o que o provedor permitir                                        | UC02        | Essencial  |
| RF06 | Cadastrar, substituir e remover a credencial do agente, conforme o provedor | UC02 | Essencial |
| RF07 | Acessar o provedor por uma interface substituível (primeiro: Antigravity, via ACP)                                        | UC03        | Essencial  |
| RF08 | Enviar tarefas e exibir as respostas do agente                                                                            | UC03        | Essencial  |
| RF09 | Mostrar o diff de todas as alterações da execução antes de gravá-las no projeto                                           | UC04        | Essencial  |
| RF10 | Exigir a aprovação ou a rejeição do resultado inteiro da execução                                                         | UC04        | Essencial  |
| RF11 | Interromper uma execução em andamento, encerrando o contêiner                                                             | UC05        | Essencial  |
| RF12 | Limitar tokens ou custo por execução, com base no que o provedor informar                                                 | UC03        | Essencial  |
| RF13 | Limitar iterações e tempo ativo por execução, inclusive quando o provedor não informar consumo                            | UC03        | Essencial  |
| RF14 | Registrar eventos, decisões, tokens, custo e erros, guardando dos arquivos apenas caminho, hash e resumo                  | UC06        | Essencial  |
| RF15 | Consultar o histórico de execuções                                                                                        | UC06        | Essencial  |
| RF16 | Abrir arquivos no editor embutido por uma extensão interna; o diff é exibido na interface própria, sem depender do editor | UC04        | Essencial  |
| RF17 | Executar no editor embutido as extensões do usuário compatíveis com o Open VSX                                            | UC01        | Essencial  |
| RF18 | Executar o agente e os comandos dele no contêiner, sobre uma cópia do projeto e dos caminhos autorizados                  | UC03        | Essencial  |
| RF19 | Permitir que o desenvolvedor autorize, antes do início da execução, um caminho fora do projeto                            | UC03        | Desejável  |
| RF20 | Deixar os arquivos sensíveis fora da cópia de trabalho, com lista configurável e autorização explícita antes da execução  | UC03        | Essencial  |
| RF21 | Entrar com o Google                                                                                                       | UC07        | Essencial  |
| RF22 | Entrar com email e senha, definindo ou trocando a senha depois de autenticado; o primeiro acesso é com Google             | UC07        | Essencial  |
| RF23 | Exibir o menu lateral completo, com o aviso "Em breve" nas áreas sem funcionalidade                                       | —           | Essencial  |
| RF24 | Manter o mesmo histórico em dois computadores, com o caminho do projeto guardado por computador                           | UC06        | Essencial  |
| RF25 | Permitir apenas uma execução ativa por vez em cada computador                                                             | UC03        | Essencial  |
| RF26 | Rejeitar o resultado com um comentário, enviado ao agente na próxima execução do chat | UC04 | Desejável |
| RF27 | Exigir uma segunda confirmação explícita para aprovar arquivos de alto risco no diff (`.vscode/`, scripts do `package.json`, hooks do Git e arquivos de CI) | UC04 | Essencial |
| RF28 | Aplicar no editor embutido o tema, a fonte, o tamanho da letra e a aparência do terminal do VS Code do desenvolvedor, e mantê-los depois de fechar e reabrir o aplicativo | UC01 | Essencial |

### Após o MVP

| Fase | Requisitos em alto nível                                                |
| ---- | ----------------------------------------------------------------------- |
| 2    | Criar e gerenciar skills e MCPs, com permissões                         |
| 3    | Criar, executar e monitorar workflows e pipelines, persistindo o estado |
| 4    | Trocar de provedor e visualizar arquitetura e dependências              |

**Conclusão:** O MVP reúne apenas o necessário para concluir uma tarefa real com controle, log, custo e proteção de dados sensíveis. Editor, terminal e arquivos vêm do VS Code embutido, e o desenvolvimento próprio se concentra no login, no agente, na aprovação, nos limites e no histórico. O RF13 é Essencial porque é o limite que sobra se o provedor não informar consumo.

## 2.5 Requisitos Não Funcionais

**Pergunta:** Com quais qualidades e limites a plataforma deve operar?

| ID    | Categoria        | Requisito                                                                                                                                                                                | Verificação                                                        |
| ----- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| RNF01 | Desempenho       | Interações da plataforma (painéis, aprovação, histórico) com p95 abaixo de 1s; editor embutido e abertura inicial do aplicativo têm meta própria, definida com base na medição da PoC | Medição de tempo em 30 interações repetidas                        |
| RNF02 | Desempenho       | Operações internas simples com p95 abaixo de 500 ms, sem contar serviços externos                                                                                                        | Medição automatizada                                               |
| RNF03 | Responsividade   | Tarefas demoradas não bloqueiam a interface; progresso atualizado a cada 1s; cancelamento percebido em até 2 s                                                                           | Teste manual cronometrado                                          |
| RNF04 | Segurança        | Nenhuma credencial em texto puro em disco; armazenamento em mecanismo seguro do sistema; senha do usuário guardada apenas como hash                                                      | Inspeção dos arquivos do aplicativo e do banco                     |
| RNF05 | Isolamento       | 0 processos do agente executados fora do contêiner; o projeto real nunca é montado nele                                                                                                  | Teste com comando que tenta acessar arquivo fora da cópia          |
| RNF06 | Confiabilidade   | Falhas do provedor tratadas com timeout de 45s e no máximo 2 tentativas, com intervalo crescente                                                                                         | Teste com provedor simulado que falha                              |
| RNF07 | Manutenibilidade | Nenhuma dependência direta entre a extensão interna e o provedor; troca do provedor sem alterar o restante                                                                               | Análise de dependências e teste com provedor simulado              |
| RNF08 | Usabilidade      | Todo erro exibido mostra a causa e uma ação sugerida                                                                                                                                     | Checklist com os fluxos de exceção da 2.3                          |
| RNF09 | Portabilidade    | Suporte inicial ao Windows (versão mínima definida na PoC); outros sistemas ficam fora do MVP                                                                                         | Teste de instalação e uso no Windows                               |
| RNF10 | Compatibilidade  | Versão do VS Code embutido fixada; atualizada só após os testes da extensão interna passarem                                                                                             | Registro da versão fixada e execução dos testes antes de atualizar |
| RNF11 | Licenciamento    | 100% dos componentes embutidos são open source e têm a licença registrada antes do uso                                                                                                   | Inventário de componentes e licenças                               |
| RNF12 | Segurança        | Os servidores locais (aplicativo e VS Code embutido) escutam apenas em 127.0.0.1; 100% das conexões sem sessão ou token são recusadas                                                    | Teste de conexão externa, sem sessão e sem token                   |
| RNF13 | Privacidade      | Histórico armazenado no PostgreSQL do Supabase, com acesso só pelo servidor local; dados enviados apenas ao provedor de IA, ao Supabase e, no login, ao Google                           | Inspeção do tráfego de rede e das permissões do banco              |
| RNF14 | Segurança | Mensagens de erro mostradas ao usuário não revelam detalhes internos (caminhos, consultas, credenciais); os detalhes ficam só no log técnico | Inspeção das mensagens dos fluxos de exceção da 2.3 |
| RNF15 | Isolamento de rede | A saída de rede do contêiner passa só por um proxy com lista de domínios autorizados; 100% das conexões a domínios fora da lista, por IP direto ou por DNS externo são recusadas e registradas | Teste da PoC com domínio, IP e DNS externos |

**Conclusão:** Segurança e controle têm precedência quando houver conflito com conveniência ou velocidade. Os requisitos RNF01, RNF05, RNF09, RNF10 e RNF11 dependem de testes da PoC e podem ser ajustados.

## 2.6 Regras de Negócio

**Pergunta:** Quais condições devem ser sempre respeitadas?

- **RN01 — Aprovação:** nenhuma alteração do agente chega ao projeto sem aprovação explícita do desenvolvedor. Dentro do contêiner, o agente age sem aprovação.
- **RN02 — Área de acesso:** o agente só acessa a cópia do projeto. Para incluir outro caminho, o desenvolvedor precisa autorizá-lo antes do início, e a autorização vale apenas para aquele caminho e aquela execução.
- **RN03 — Limite:** o limite é verificado a cada evento recebido do agente e, ao ser atingido, a execução é interrompida.
- **RN04 — Custo:** o cálculo usa o preço do modelo na data da execução, guardado no log.
- **RN05 — Credenciais:** credenciais e senhas não aparecem em logs, arquivos do projeto ou contexto enviado ao modelo.
- **RN06 — Terminal do usuário:** o terminal integrado do VS Code pertence ao desenvolvedor e é separado do contêiner do agente. O ambiente em que ele roda depende do teste do editor na PoC.
- **RN07 — Dados sensíveis:** arquivos sensíveis (como `.env`, chaves e certificados) não entram na cópia de trabalho sem autorização explícita do desenvolvedor.

**Conclusão:** Essas regras tratam os riscos de ação destrutiva, consumo sem limite e exposição de credenciais e dados sensíveis, e deixam claro quem controla cada ambiente de execução.

## 2.7 Critérios de Aceitação

**Pergunta:** Como confirmar que os requisitos foram atendidos?

Todos os requisitos funcionais têm critério. Os não funcionais são verificados pela coluna "Verificação" da seção 2.5.

| Referência | Dado                                                       | Quando                                                    | Então                                                                                           |
| ---------- | ---------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| RF01       | o aplicativo aberto                                        | o desenvolvedor seleciona uma pasta                       | a árvore de arquivos é exibida e os arquivos podem ser abertos                                  |
| RF02       | um arquivo do projeto                                      | o desenvolvedor o cria, edita, salva, renomeia ou exclui  | a alteração aparece no disco                                                                    |
| RF03       | um projeto aberto                                          | o desenvolvedor abre o terminal                           | o diretório inicial é a pasta do projeto                                                        |
| RF04       | projetos abertos anteriormente                             | o aplicativo é aberto                                     | os projetos aparecem na lista de recentes                                                       |
| RF05       | um agente existente                                        | o desenvolvedor altera nome, modelo ou instruções         | a próxima execução usa os novos valores; o que o provedor não permite aparece como indisponível |
| RF06 | um provedor que exige credencial | o desenvolvedor cadastra, substitui ou remove a credencial do agente | a credencial passa a ser usada, é trocada ou é apagada, sem ficar visível |
| RF07       | um provedor simulado no lugar do real                      | uma tarefa é executada                                    | a execução funciona sem alterar o restante da plataforma                                        |
| RF08       | um agente pronto                                           | o desenvolvedor envia uma tarefa                          | as respostas aparecem à medida que chegam                                                       |
| RF09       | uma execução que alterou arquivos                          | o agente termina                                          | o diff de todos os arquivos criados, alterados e apagados é exibido antes de qualquer escrita   |
| RF10       | um resultado aguardando decisão                            | o desenvolvedor rejeita                                   | o projeto permanece igual                                                                       |
| RF11       | uma execução ativa                                         | o desenvolvedor interrompe                                | o contêiner é encerrado, nada é aplicado e nenhuma nova ação começa                             |
| RF12       | um limite de tokens ou custo definido                      | o consumo informado o atinge                              | a execução é interrompida                                                                       |
| RF13       | um limite de iterações ou tempo definido                   | ele é atingido, com ou sem consumo informado              | a execução é interrompida e o motivo é registrado; a espera pela aprovação não conta            |
| RF14       | uma execução concluída ou interrompida                     | o registro é inspecionado                                 | constam eventos, decisão, tokens, custo e erros, sem conteúdo de arquivos                       |
| RF15       | várias execuções registradas                               | o desenvolvedor abre o histórico                          | a lista mostra data, tarefa, status, tokens e custo, com acesso aos detalhes                    |
| RF16       | um arquivo citado no chat                                  | o desenvolvedor pede para abri-lo                         | o arquivo abre no editor embutido; o diff continua disponível mesmo sem o editor                |
| RF17       | uma extensão do usuário no Open VSX                        | o aplicativo é aberto                                     | a extensão funciona no editor embutido                                                          |
| RF18       | uma execução iniciada                                      | o agente lê, altera ou executa                            | tudo acontece no contêiner, sobre a cópia; o projeto real não muda                              |
| RF19       | um caminho fora do projeto necessário à tarefa             | o desenvolvedor o autoriza antes de iniciar               | só aquele caminho entra na execução; na seguinte o acesso volta a ser negado                    |
| RF20       | um arquivo sensível no projeto (por exemplo `.env`)        | a cópia de trabalho é criada                              | o arquivo fica de fora e isso é registrado, salvo autorização explícita                         |
| RF21       | o aplicativo sem sessão                                    | o desenvolvedor entra com o Google                        | o menu é liberado                                                                               |
| RF22       | um usuário autenticado com Google                          | ele define uma senha e sai                                | consegue entrar com email e senha                                                               |
| RF22       | uma senha definida                                         | o desenvolvedor a troca                                   | a senha anterior e as sessões antigas deixam de valer                                           |
| RF23       | o menu lateral                                             | o desenvolvedor abre uma área sem funcionalidade          | a tela exibe "Em breve"                                                                         |
| RF24       | uma execução registrada em um computador                   | o desenvolvedor entra no outro                            | a execução aparece no histórico                                                                 |
| RF25       | uma execução ativa ou aguardando aprovação                 | o desenvolvedor tenta iniciar outra                       | o início é recusado, com a causa exibida                                                        |
| RF26 | um resultado aguardando decisão | o desenvolvedor rejeita com um comentário | o projeto permanece igual e o comentário é enviado ao agente na próxima execução do chat |
| RF27 | um diff que inclui arquivo de alto risco (por exemplo `.vscode/tasks.json`) | o desenvolvedor aprova o resultado | a plataforma lista esses arquivos e exige uma segunda confirmação explícita antes de gravar |
| RF28 | o VS Code do desenvolvedor com tema, fonte, tamanho da letra e aparência do terminal configurados | o editor embutido é aberto | a aparência é igual à do VS Code do desenvolvedor e continua igual depois de fechar e reabrir o aplicativo |
| RF28 | um tema ou extensão de aparência que não existe no Open VSX | o editor embutido é aberto | o aplicativo avisa qual item não foi encontrado, em vez de usar o tema padrão sem aviso |
| RN02       | um caminho fora do projeto e não autorizado                | o agente tenta acessá-lo                                  | o caminho não existe no contêiner                                                               |
| RN02       | um resultado com link simbólico ou caminho fora do projeto | ele vai ser aplicado                                      | a aplicação é recusada e registrada                                                             |
| RN04       | uma execução com custo calculado                           | o registro é inspecionado                                 | constam o preço do modelo e a data usados no cálculo                                            |
| RN05       | uma credencial ou senha cadastrada                         | os logs são inspecionados                                 | ela não aparece                                                                                 |
| RN06       | um comando digitado no terminal do VS Code                 | ele é executado                                           | roda fora do contêiner do agente                                                                |
| RNF12      | os servidores locais em execução                           | uma conexão externa, sem sessão ou sem token tenta acesso | a conexão é recusada                                                                            |

**Conclusão:** Esses critérios complementam os critérios gerais e a Definition of Done da Fase 01, e cobrem 100% dos requisitos funcionais.

## 2.8 Decisões e Questões em Aberto

**Pergunta:** O que precisa ser decidido antes da arquitetura?

| Questão                     | Situação  | Definição                                                                                             |
| --------------------------- | --------- | ----------------------------------------------------------------------------------------------------- |
| Formato da solução          | Decidido  | Aplicativo Electron que embute o VS Code (Code - OSS, via openvscode-server)                          |
| Editor                      | Decidido  | VS Code embutido, com extensões compatíveis do Open VSX                                               |
| Autenticação                | Decidido  | Google e email/senha; a senha é definida depois do primeiro login com Google                          |
| Banco de dados              | Decidido  | PostgreSQL no Supabase, compartilhado pelos dois computadores                                         |
| Aprovação                   | Decidido  | Resultado inteiro, ao fim da execução, exibido no chat                                                |
| Aprovação integral | Decidido | Limitação conhecida do MVP: diffs grandes são difíceis de revisar; a aplicação parcial por arquivo fica fora do MVP |
| Execuções simultâneas       | Decidido  | Uma execução ativa por vez em cada computador                                                         |
| Comandos do agente          | Decidido  | Rodam sem aprovação, apenas dentro do contêiner                                                       |
| Extensões do usuário        | A validar | Verificar quais das extensões em uso existem no Open VSX                                              |
| Integração com o editor     | A validar | Extensão interna como ponte; encaixe visual a testar na PoC                                        |
| Aparência do editor | A validar | Tema, fonte e configurações do VS Code aplicados no editor embutido e mantidos ao reabrir o aplicativo (RF28); testar no protótipo 3 da PoC, com porta fixa e aleatória |
| Primeiro provedor           | A validar | Antigravity, via ACP, rodando no contêiner                                                            |
| Credenciais do provedor     | A validar | Verificar se o login do Antigravity funciona e persiste no contêiner                                  |
| Cancelamento da execução    | A validar | Verificar se encerrar o contêiner para o agente e os comandos                                         |
| Contagem de tokens          | A validar | Verificar se o ACP informa consumo; se não, o RF13 é o único limite                                   |
| Caminhos autorizados        | A validar | Cópia extra para o contêiner por execução (RF19, Desejável)                                           |
| Rede do contêiner | Decidido | Saída só pelo proxy com lista de domínios (RNF15); risco residual nas requisições legítimas ao provedor |
| Arquivo não salvo no editor | Em aberto | Definir o que acontece quando o resultado aprovado altera um arquivo aberto com alterações não salvas |
| Sistema operacional         | Decidido  | Windows                                                                                               |

### Riscos novos para o registro da Fase 01

| Risco                                                             | Tratamento                                           |
| ----------------------------------------------------------------- | ---------------------------------------------------- |
| Segredos ou dados pessoais do projeto enviados ao provedor de IA  | RF20 e RN07; segredos em arquivos comuns geram aviso |
| Provedor não informa consumo, tornando o limite de custo inviável | RF13 essencial e teste da PoC                     |
| Agente lê, grava ou executa sem pedir permissão                   | Contêiner sobre cópia e aprovação do resultado       |
| Código copiado ou sessão do agente vazam pela rede do contêiner   | Saída só pelo proxy com lista de domínios (RNF15); risco residual nas requisições legítimas ao provedor           |

**Conclusão:** A PoC deve validar o agente no contêiner (login, persistência, limites e interrupção), a compatibilidade das extensões, a integração com o VS Code embutido e o login com Google no Electron. Os requisitos que dependem desses testes serão revisados conforme o resultado. O fork do Code - OSS fica como plano B, caso o embutido não comporte a interface.

## 2.9 Rastreabilidade

**Pergunta:** Cada requisito serve a algum objetivo, e cada objetivo está coberto por requisitos testáveis?

Os objetivos O1 a O5 estão definidos na Fase 01, seção 1.1.

| Objetivo                                                     | Casos de uso           | Requisitos funcionais         | Regras           | Não funcionais             | Critérios (2.7)                      |
| ------------------------------------------------------------ | ---------------------- | ----------------------------- | ---------------- | -------------------------- | ------------------------------------ |
| O1 — Escrever e editar código no mesmo ambiente              | UC01                   | RF01 a RF04, RF16, RF17, RF23, RF28 | RN06             | RNF01, RNF09, RNF10, RNF11 | RF01 a RF04, RF16, RF17, RF23, RF28, RN06  |
| O2 — Delegar tarefas a agentes com controle do desenvolvedor | UC02, UC03, UC04, UC05 | RF05 a RF11, RF16, RF19, RF25 a RF27 | RN01, RN02       | RNF03, RNF06, RNF07, RNF08 | RF05 a RF11, RF16, RF19, RF25 a RF27, RN02  |
| O3 — Saber o consumo e o custo de cada execução              | UC03, UC06             | RF12 a RF15, RF24             | RN03, RN04       | RNF02, RNF13               | RF12 a RF15, RF24, RN04              |
| O4 — Executar com segurança e proteger dados                 | UC02, UC03, UC04, UC07 | RF06, RF18, RF20, RF21, RF22  | RN02, RN05, RN07 | RNF04, RNF05, RNF12 a RNF15 | RF06, RF18, RF20 a RF22, RN05, RNF12 |
| O5 — Visualizar a relação entre código, agentes e custos     | —                      | Pós-MVP (Fase 4)              | —                | —                          | A definir                            |

**Conclusão:** Todos os requisitos do MVP estão ligados a pelo menos um objetivo. O O5 não tem requisito no MVP e será testado por protótipo na PoC.

## 2.10 Controle de Mudanças e Quality Gate

### Controle de mudanças

**Pergunta:** Como os requisitos podem mudar sem perder o controle?

- Toda mudança em requisito, regra ou critério gera uma **nova versão** do documento.
- Cada versão registra data, o que mudou e o motivo.
- Mudanças que afetam escopo do MVP ou prioridade são revisadas contra a Fase 01 antes de entrar.
- Requisito removido é marcado como removido, e o ID não é reaproveitado.

| Versão | Data        | Mudança                                                                                                                                                                                               | Motivo                                                 |
| ------ | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 0.1    | 17/12/2026  | Primeiro rascunho                                                                                                                                                                                     | Fase 01 concluída                                      |
| 0.2    | 17/12/2026  | Formato Electron com VS Code embutido; seções 2.2 e 2.3; RF16 a RF18; RNF09 a RNF12; RN06                                                                                                             | Decisão de usar as extensões do VS Code em app próprio |
| 0.3    | 17/12/2026  | RN02 com autorização explícita; RF19; RF11 e RNF01 ajustados                                                                                                                                          | Revisão do desenvolvedor                               |
| 0.4    | 17/12/2026  | RNF quantificados; critérios para todos os RF; RF20, RN07 e RNF13; RF13 essencial; seções 2.9 e 2.10                                                                                                  | Aplicação do guia de qualidade da fase                 |
| 0.5    | 17/12/2026  | Agente no contêiner sobre cópia e aprovação do resultado inteiro (RF09 a RF11, RF18 a RF20, RN01, RN02, RN07); RF13, RF14, RF16, RNF04, RNF05, RNF12, RNF13, RN05 e RN06 ajustados; RF21 a RF25; UC07 | Achados do design (Fase 03, versão 0.6)                |
| 0.6 | 18/12/2026 | Fluxo de exceção do arquivo modificado alinhado à Fase 03; objetivos O1 a O5 referenciados à Fase 01; Fase 0 renomeada para PoC | Revisão de consistência entre as fases 01, 02 e 03 |
| 0.7 | 19/12/2026 | RF06 reescrito; RF26 a RF28; RNF14 e RNF15; limitação da aprovação integral, rede do contêiner e aparência do editor registradas na 2.8; rastreabilidade atualizada | Decisões da revisão do design de 19/12/2026 |

### Quality Gate

**Pergunta:** Os critérios de saída da fase estão atendidos?

| Critério de saída                             | Situação | Evidência ou pendência                                                          |
| --------------------------------------------- | -------- | ------------------------------------------------------------------------------- |
| Requisitos revisados e aprovados pelo negócio | Pendente | Registrar a aprovação do desenvolvedor (data e versão)                          |
| 100% dos requisitos com critério de aceitação | Atendido | Seção 2.7 (RF01 a RF28) e coluna "Verificação" da 2.5                           |
| RNF quantificados e acordados                 | Parcial  | Quantificados na 2.5; metas de RNF01 e RNF09 dependem da PoC; falta o aceite |
| Backlog priorizado e MVP definido             | Parcial  | MVP e prioridades definidos; falta o backlog com user stories                   |
| Matriz de rastreabilidade iniciada            | Atendido | Seção 2.9                                                                       |

**Conclusão:** A fase só avança quando os itens pendentes forem resolvidos ou aceitos de forma explícita, com registro na tabela de versões.
