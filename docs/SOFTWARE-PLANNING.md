# Fase 01 — Planejamento

## 1.1 Objetivo

A ideia é desenvolver uma **plataforma integrada de engenharia de software** que permita **escrever, analisar e editar código-fonte** no mesmo ambiente em que são gerenciados **agentes, workflows, skills, MCPs e pipelines**.

A plataforma deverá oferecer uma interface **intuitiva, moderna, limpa e profissional**, centralizando ferramentas, informações e processos. Dessa forma, o desenvolvedor poderá **compreender, visualizar e interagir com o fluxo completo de um projeto, entender sua arquitetura, identificar dependências e tomar decisões técnicas de maneira mais consciente e eficiente**.

O objetivo final é **reduzir a complexidade cognitiva** envolvida no desenvolvimento e na manutenção de projetos.

### Objetivos específicos

Os códigos abaixo são usados na rastreabilidade das fases seguintes.

- **O1:** escrever e editar código no mesmo ambiente.
- **O2:** delegar tarefas a agentes com controle do desenvolvedor.
- **O3:** saber o consumo e o custo de cada execução.
- **O4:** executar com segurança e proteger os dados.
- **O5:** visualizar a relação entre código, agentes e custos.

### Justificativa

Já existem editores com assistentes e agentes de IA, extensões para o VS Code e ferramentas de orquestração de workflows e pipelines. A lacuna que este projeto pretende explorar é **visualizar e controlar, em um só lugar, a relação entre código, agentes, ferramentas, execuções e custos**.

Essa lacuna será validada na PoC, testando as alternativas existentes e registrando o que cada uma não atende. O formato da solução foi decidido na Fase 02: **aplicativo próprio (Electron) que embute o VS Code**, para ter liberdade de interface e manter as extensões habituais. A PoC valida se essa escolha é viável; o plano B, caso o VS Code embutido não comporte a interface, é um fork do Code - OSS.

### Glossário

| Termo    | Definição adotada no projeto                                                                   |
| -------- | ---------------------------------------------------------------------------------------------- |
| Agente   | Programa que usa um modelo de IA para decidir e executar ações em busca de um objetivo.        |
| Skill    | Conjunto reutilizável de instruções e recursos que ensina um agente a fazer um tipo de tarefa. |
| MCP      | Model Context Protocol, padrão para conectar agentes a ferramentas e fontes de dados.          |
| Workflow | Fluxo de etapas com agentes e decisões, cujo caminho pode variar conforme os resultados.       |
| Pipeline | Sequência predefinida e repetível de etapas automatizadas, como build, teste e publicação.     |
| Provedor | Serviço que disponibiliza modelos de IA.                                                       |
| PoC | Prova de conceito: fase de protótipos descartáveis que valida as incertezas técnicas antes do MVP (antes chamada de "Fase 0"). |

## 1.2 Estudo de Viabilidade

### Viabilidade Técnica

**Pergunta:** Consigo desenvolver essa solução com os recursos técnicos disponíveis?

Sim, porém será um projeto trabalhoso, que exigirá estudo, planejamento e um nível considerável de conhecimento técnico. A solução exige estudar, desenvolver e integrar mecanismos para:

- Integração entre diferentes ferramentas e tecnologias;
- Comunicação entre os componentes da plataforma;
- Gerenciamento e execução de processos;
- Visualização de arquiteturas e dependências;
- Execução e monitoramento de tarefas.

**Principais desafios técnicos:**

- Definir uma arquitetura escalável e modular, evitando acoplamento excessivo.
- Integrar diferentes tecnologias, ferramentas e serviços externos.
- Desenvolver uma interface com diversas funcionalidades sem comprometer a usabilidade.
- Gerenciar a interação entre agentes, workflows e MCPs.
- Garantir estabilidade, desempenho e segurança.
- Implementar gerenciamento de permissões e isolamento de execução.
- Persistir o estado de agentes e workflows.
- Garantir compatibilidade entre diferentes provedores e modelos de IA.
- Gerenciar o contexto e o histórico das interações.
- Implementar observabilidade, incluindo logs, métricas e rastreamento de execuções.

Para o editor, será reutilizado um componente pronto. O VS Code serve como referência de experiência, e não como algo a ser reimplementado.

**Conclusão:** Tecnicamente viável, com desenvolvimento incremental e complexidade introduzida gradualmente.

### Viabilidade Econômica

**Pergunta:** O investimento financeiro e o tempo necessários compensam os benefícios esperados?

Do ponto de vista pessoal, o projeto é um investimento em produtividade, conhecimento e desenvolvimento profissional. Não há intenção de comercialização ou retorno financeiro direto.

**Principais custos e fatores econômicos:**

- Tempo de planejamento, desenvolvimento e manutenção, e o respectivo custo de oportunidade.
- Infraestrutura, hospedagem e armazenamento, caso sejam necessários.
- Consumo de APIs, modelos de IA e serviços externos.
- Licenças e assinaturas de ferramentas.
- Armazenamento de históricos, contextos e dados dos projetos.
- Execução de agentes e workflows.
- Futuras expansões.

**Conclusão:** Economicamente viável para uso pessoal, desde que os custos financeiros e o tempo investido sejam compatíveis com os benefícios esperados.

### Viabilidade Operacional

**Pergunta:** O software poderá ser utilizado e mantido de maneira eficiente dentro da minha rotina?

Por ser de uso pessoal, não haverá adaptação de equipe nem treinamento de usuários. Ainda assim, a ferramenta precisa integrar funcionalidades sem se tornar complexa demais.

**Principais desafios operacionais:**

- Desenvolver uma interface intuitiva e de fácil navegação.
- Organizar as funcionalidades de maneira lógica e consistente.
- Garantir o funcionamento integrado dos módulos.
- Facilitar a configuração de agentes, workflows, skills, MCPs e pipelines.
- Permitir o monitoramento de processos e a identificação de erros.
- Facilitar a manutenção, a atualização e a expansão.
- Evitar que a ferramenta fique mais difícil de administrar do que os projetos que pretende organizar.
- Gerenciar a compatibilidade entre versões de provedores, modelos, ferramentas e protocolos.

**Conclusão:** Operacionalmente viável, priorizando facilidade de uso e simplicidade de manutenção.

### Viabilidade Legal

**Pergunta:** A solução respeita as leis, licenças e termos de utilização aplicáveis?

**Principais aspectos legais:**

- **Licenças de software:** verificar as licenças de bibliotecas, frameworks e ferramentas de terceiros.
- **APIs e serviços externos:** respeitar termos de utilização e condições de acesso.
- **LGPD:** o art. 4º, I, exclui o tratamento realizado por pessoa natural para fins exclusivamente particulares e não econômicos. Reavaliar o enquadramento se o uso mudar, por exemplo em uso profissional, compartilhamento ou tratamento de dados de clientes.
- **Segurança da informação:** proteger credenciais, tokens e chaves de API.
- **Propriedade intelectual:** respeitar os direitos autorais de códigos e componentes incorporados.
- **Contratos e regulamentações:** verificar restrições específicas dos serviços, incluindo o que os provedores de IA fazem com o código enviado.
- **Isolamento:** impedir que código e ferramentas externas acessem arquivos, credenciais ou recursos sem autorização.

**Conclusão:** Legalmente viável, respeitando licenças, contratos e regulamentações, com proteção de credenciais desde a concepção.

## 1.3 Definição de Escopo

### Entra

- Editor de código integrado, baseado em componente existente.
- Criação, configuração e gerenciamento de agentes de IA.
- Criação, gerenciamento e execução de workflows.
- Criação e gerenciamento de skills.
- Criação, gerenciamento e integração de MCPs.
- Criação, gerenciamento e execução de pipelines.
- Monitoramento de tokens de entrada e saída e de custos por modelo e agente.
- Suporte a diferentes provedores de IA por arquitetura multiprovider.
- Visualização da arquitetura, dos componentes e de suas dependências.
- Integração entre código-fonte, agentes, workflows, skills, MCPs e pipelines.
- Interface gráfica intuitiva, moderna, limpa e profissional.
- Centralização das ferramentas e informações de desenvolvimento.
- Monitoramento de processos e identificação de erros.
- Organização e gerenciamento de projetos.
- Terminal integrado para executar comandos e projetos.

### Sai

- Comercialização ou disponibilização como SaaS.
- Desenvolvimento de LLMs próprios.
- Criação de linguagens de programação próprias.
- Reimplementação de ferramentas externas existentes.
- Desenvolvimento de sistemas operacionais ou ambientes de execução próprios.
- Funcionalidades sem relação direta com o objetivo central.
- Colaboração avançada entre múltiplos usuários.
- Infraestrutura própria de hospedagem em larga escala.

### MVP (Minimum Viable Product)

O MVP deve permitir o ciclo básico: **abrir um projeto, pedir uma tarefa a um agente, revisar o resultado e saber quanto custou.**

- Abrir e organizar um projeto local.
- Editor de código e terminal integrados.
- Um agente configurável, usando um único provedor por meio de uma interface preparada para outros.
- Aprovação do resultado pelo desenvolvedor antes de qualquer alteração chegar ao projeto; o agente só age livremente dentro de um contêiner isolado, sobre uma cópia do projeto.
- Log de cada execução, com tokens, custo e erros.
- Limite de tokens ou de custo por execução.
- Armazenamento seguro da chave de API.

Ficam para depois do MVP: skills, MCPs, workflows, pipelines, múltiplos provedores e visualização de arquitetura.

### Fases e marcos

| Fase | Entrega                                           | Marco de conclusão                                     |
| ---- | ------------------------------------------------- | ------------------------------------------------------ |
| 0 (PoC) | Prova de conceito: validação da lacuna e dos riscos técnicos com protótipos descartáveis | Veredito registrado para cada incerteza técnica e decisão de seguir para o MVP |
| 1    | MVP                                               | Uma tarefa real concluída com agente, log e custo      |
| 2    | Skills e MCPs                                     | Agente usando uma skill e um MCP, com permissões       |
| 3    | Workflows e pipelines                             | Um fluxo real executado e monitorado do início ao fim  |
| 4    | Multiprovider e visualização de arquitetura       | Troca de provedor e mapa de dependências de um projeto |

Uma fase só começa depois que a anterior atingir seu marco.

## 1.4 Identificação dos Stakeholders

**Pergunta:** Quem está envolvido no desenvolvimento, uso, manutenção ou funcionamento da plataforma?

- **Desenvolvedor:** stakeholder principal, responsável por planejar, desenvolver, utilizar, manter e evoluir a plataforma.
- **Provedores de IA:** disponibilizam os modelos usados pelos agentes.
- **Provedores de serviços externos:** plataformas, APIs e ferramentas integradas.
- **Comunidade e desenvolvedores de terceiros:** mantêm bibliotecas, frameworks e protocolos utilizados.

**Conclusão:** Há um stakeholder principal, mas a disponibilidade, a compatibilidade e a confiabilidade das integrações precisam ser consideradas.

## 1.5 Premissas e Restrições

### Premissas

**Pergunta:** Quais pressupostos orientam o desenvolvimento?

- A plataforma será inicialmente para uso pessoal.
- O desenvolvimento será incremental, priorizando o essencial.
- Serão utilizadas tecnologias existentes sempre que possível.
- A integração com provedores de IA dependerá de APIs ou mecanismos compatíveis.
- A arquitetura deverá permitir novos provedores, ferramentas e funcionalidades.
- Os componentes serão organizados de maneira modular.
- Serão priorizadas tecnologias com licenças compatíveis.

### Restrições

**Pergunta:** Quais limitações podem restringir o projeto?

- Tempo limitado para desenvolvimento e manutenção.
- Orçamento limitado para infraestrutura, APIs e serviços.
- Limites, disponibilidade e condições dos provedores de IA.
- Restrições de APIs, protocolos e ferramentas de terceiros.
- Limitações de hardware e infraestrutura.
- Necessidade de compatibilidade entre tecnologias e versões.
- Licenças e termos de utilização.
- Necessidade de segurança e isolamento na execução de código.

**Conclusão:** As premissas direcionam as decisões, e as restrições evitam planos incompatíveis com os recursos disponíveis.

## 1.6 Gestão de Riscos

**Pergunta:** O que pode comprometer o projeto, e como prevenir ou minimizar os impactos?

### Critérios de avaliação

- **Probabilidade:** possibilidade de o risco acontecer.
- **Impacto:** prejuízo que sua ocorrência pode causar.
- **Mitigação:** ações preventivas ou corretivas.
- **Responsável:** quem acompanha o risco e executa a mitigação.

| Classificação | Probabilidade          | Impacto                  |
| ------------- | ---------------------- | ------------------------ |
| Baixa / Baixo | Pouco provável         | Consequências pequenas   |
| Média / Médio | Possibilidade moderada | Consequências relevantes |
| Alta / Alto | Grande possibilidade   | Consequências graves     |

### Riscos prioritários

1. **Crescimento do escopo e sobrecarga**, que podem impedir a entrega do MVP.
2. **Indisponibilidade de tempo**, que afeta todo o cronograma.
3. **Ações indevidas de agentes**, que podem causar perda de dados ou exposição de credenciais.

### Riscos técnicos

| Risco                                            | Probabilidade | Impacto |
| ------------------------------------------------ | ------------- | ------- |
| Complexidade excessiva da arquitetura            | Alta          | Alto    |
| Incompatibilidade entre provedores e ferramentas | Alta          | Alto    |
| Agente executar ação destrutiva                  | Média         | Alto    |
| Prompt injection por código, páginas ou MCPs     | Média         | Alto    |
| Loop de agente consumindo tokens sem limite      | Média         | Alto    |
| Problemas de desempenho com múltiplos processos  | Média         | Alto    |
| Falhas de segurança e exposição de credenciais   | Média         | Alto    |
| Alteração ou descontinuação de APIs              | Média         | Alto    |
| Dificuldade de manutenção e evolução dos módulos | Média         | Alto    |

### Riscos relacionados a pessoas

| Risco                                             | Probabilidade | Impacto |
| ------------------------------------------------- | ------------- | ------- |
| Falta de conhecimento em determinadas tecnologias | Alta          | Médio   |
| Documentação inconsistente ou desorganizada       | Média         | Médio   |
| Desmotivação ou perda de interesse                | Média         | Alto    |
| Indisponibilidade de tempo                        | Alta          | Alto    |
| Sobrecarga pela quantidade de funcionalidades     | Alta          | Alto    |

### Riscos relacionados ao projeto

| Risco                                                | Probabilidade | Impacto |
| ---------------------------------------------------- | ------------- | ------- |
| Crescimento descontrolado do escopo (Scope Creep)    | Alta          | Alto    |
| Tempo investido superior aos benefícios              | Média         | Alto    |
| Custos elevados com APIs e IA                        | Média         | Médio   |
| Funcionalidades que não atendam a necessidades reais | Média         | Alto    |
| Dependência excessiva de fornecedores externos       | Média         | Alto    |

### Estratégias de mitigação

- **Complexidade arquitetural:** arquitetura modular, entregas incrementais e nada desnecessário.
- **Incompatibilidade:** contratos de integração, adaptadores e comunicação padronizada.
- **Ações destrutivas:** agente em contêiner isolado sobre uma cópia do projeto, aprovação do resultado antes de aplicar e uso de Git para reverter alterações rastreadas.
- **Prompt injection:** tratar conteúdo externo como não confiável, aplicar privilégio mínimo e exigir confirmação para ações sensíveis. Isso reduz o risco, mas não o elimina.
- **Loop de agente:** limite de iterações, de tempo, de tokens e de custo, com botão de interrupção.
- **Desempenho:** testes de carga e monitoramento de recursos.
- **Segurança:** gerenciamento seguro de credenciais, permissões e isolamento.
- **Serviços externos e fornecedores:** camadas de abstração para facilitar atualização e substituição.
- **Manutenção e documentação:** padrões de código e documentação, registro de decisões arquiteturais e testes automatizados.
- **Conhecimento técnico:** estudo progressivo, documentação oficial e protótipos.
- **Desmotivação e tempo:** entregas pequenas, metas realistas e poucas tarefas em andamento.
- **Sobrecarga e escopo:** seguir o MVP e registrar novas ideias em um backlog antes de incorporá-las.
- **Retorno do investimento:** avaliar os benefícios a cada marco.
- **Custos com IA:** monitorar consumo e aplicar limites por modelo e agente.

**Responsável:** o próprio desenvolvedor.

**Conclusão:** Os riscos serão revisados ao final de cada fase e sempre que houver mudança relevante.

## 1.7 Critérios de Sucesso

**Pergunta:** Como determinar se a plataforma atingiu seus objetivos?

- Permitir a criação, edição e gerenciamento de projetos.
- Disponibilizar um editor de código integrado, usando o VS Code como referência.
- Criar, configurar e executar agentes, workflows e pipelines.
- Gerenciar e integrar skills e MCPs.
- Suportar diferentes provedores e modelos por arquitetura multiprovider.
- Visualizar a arquitetura, os componentes e suas dependências.
- Monitorar execuções, consultar logs e identificar erros.
- Acompanhar o consumo e os custos de tokens por modelo e agente.
- Manter os módulos integrados e consistentes.
- Oferecer interface intuitiva, organizada e fácil de usar.
- Permitir expansão sem grandes alterações na estrutura central.
- Disponibilizar um terminal integrado para executar comandos e projetos.

**Conclusão:** O projeto terá sucesso se for usado de fato e reduzir a fragmentação entre ferramentas, e não apenas se as funcionalidades existirem.

## 1.8 Plano de Qualidade

**Pergunta:** Como a qualidade será definida, avaliada e garantida?

A qualidade considera confiabilidade, desempenho, segurança, usabilidade, manutenibilidade e integração, e não apenas a quantidade de funcionalidades.

**Principais objetivos de qualidade:**

- Atender aos requisitos definidos.
- Manter operações consistentes e confiáveis.
- Identificar e corrigir falhas durante o desenvolvimento.
- Garantir o funcionamento integrado dos módulos.
- Manter desempenho adequado.
- Proteger dados, credenciais e recursos.
- Facilitar manutenção e expansão.
- Oferecer interface intuitiva e consistente.

### Critérios de Aceitação Gerais

- A funcionalidade atende aos objetivos para os quais foi desenvolvida.
- Os fluxos principais se comportam como esperado.
- Entradas inválidas e situações inesperadas são tratadas.
- Os erros são apresentados de forma compreensível.
- Permissões e restrições de acesso são respeitadas.
- A integração com outros módulos funciona.
- Os dados são armazenados, recuperados e atualizados de forma consistente.
- A interface é clara e organizada.
- Não há falhas críticas conhecidas no fluxo principal.
- Os testes correspondentes foram aprovados.

### Definition of Done (DoD)

Uma tarefa será considerada concluída quando:

- A implementação atender ao escopo definido.
- O código seguir os padrões do projeto.
- Não houver erros conhecidos que comprometam o funcionamento.
- Os testes unitários e de integração aplicáveis estiverem aprovados.
- Os critérios de aceitação tiverem sido atendidos.
- A documentação estiver atualizada, quando necessário.
- Não houver credenciais ou informações sensíveis no código ou nos arquivos versionados.
- A funcionalidade tiver sido validada com os componentes relacionados.
- Não houver regressões conhecidas.

### Níveis de Teste

| Nível      | Finalidade                                      | No MVP                                                |
| ---------- | ----------------------------------------------- | ----------------------------------------------------- |
| Unitário   | Verificar funções e componentes isolados        | Obrigatório na lógica de custos, limites e permissões |
| Integração | Validar a comunicação entre módulos e serviços  | Obrigatório no provedor, arquivos e terminal          |
| Sistema    | Avaliar a plataforma como um todo               | Roteiro manual do fluxo principal                     |
| Aceitação  | Confirmar que atende à necessidade              | Uso real em um projeto                                |
| Regressão  | Garantir que mudanças não quebrem o que existia | Execução automática dos testes existentes             |

Testes de segurança são obrigatórios no MVP para permissões e credenciais. Testes de desempenho serão feitos conforme a natureza de cada funcionalidade.

### Metas de Desempenho

- **Interface:** operações comuns de navegação e interação em até 2 segundos, preferencialmente.
- **Operações internas simples:** p95 abaixo de 500 ms, sem contar serviços externos.
- **Tarefas demoradas:** não bloqueiam a interface, mostram progresso e podem ser canceladas.
- **Recursos:** memória e processamento monitorados.
- **Concorrência:** execuções simultâneas sem perda de estabilidade.
- **Escalabilidade interna:** novos processos e funcionalidades sem grandes mudanças estruturais.

Para serviços externos, tratar latência, timeout, novas tentativas e falhas.

### Metas de Segurança

- **Credenciais:** armazenadas em mecanismo seguro, fora do código, dos logs e do versionamento.
- **Permissões:** agentes, ferramentas e processos com o mínimo acesso necessário.
- **Isolamento:** execução de código e comandos externos separada do ambiente principal. O isolamento adotado é um contêiner Docker sobre uma cópia do projeto (Fase 02); a PoC valida o endurecimento.
- **Proteção de dados:** evitar exposição e armazenamento desnecessários.
- **Comunicação segura:** com APIs e serviços externos.
- **Validação de entradas:** de usuários, agentes e serviços.
- **Registro de atividades:** logs auditáveis, sem informações sensíveis.
- **Tratamento de falhas:** erros não expõem dados internos nem liberam operações indevidas.
- **Dependências:** acompanhar vulnerabilidades e manter versões seguras.

A verificação será feita por testes, revisão de código e análise de dependências.

**Conclusão:** A qualidade é uma responsabilidade contínua, sustentada pelos critérios de aceitação, pela DoD, pelos testes e pelas metas de desempenho e segurança.
