# Pendências dos documentos (revisão de 18/12/2026)

Itens apontados na revisão das fases 01, 02 e 03. Os da seção 1 foram aplicados pelo script `fix-docs.mjs`. Os demais seguem abertos.

## 1. Aplicado pelo script

- Fase 01: objetivos O1 a O5 criados na seção 1.1; formato da solução atualizado (decidido na Fase 02); MVP e mitigação de ações destrutivas alinhados à aprovação do resultado; isolamento definido como contêiner; concordância na legenda de risco; PoC definida no glossário e na tabela de fases.
- Fase 02: fluxo de exceção do arquivo modificado alinhado à Fase 03; referência aos objetivos O1 a O5; versão 0.6 no histórico.
- Fase 03: versão da Fase 02 citada (0.5); IDs RF23 e RF24 alinhados à Fase 02; aspa sobrando na CSP.
- Todos: "Fase 0" renomeada para "PoC" (prova de conceito), para não confundir com "Fase 01" e "Fase 1".

## 2. Conferir à mão (não foi possível verificar)

- Fase 03, seções 3.14 a 3.18: não foram analisadas. Procurar `RF23` e `RF24` e conferir se seguem a numeração da Fase 02 (RF23 = menu "Em breve", RF24 = histórico nos dois computadores).
- RNF14 (mensagens de erro genéricas) aparece na Fase 03 mas não na tabela de RNF da Fase 02. Se estiver proposto na 3.15, aprovar e levar para a Fase 02.
- Fase 03: acrescentar uma linha ao histórico de versões registrando esta revisão (renomeação para PoC e IDs).

## 3. Precisa de decisão sua

- Datas das versões 0.1 a 0.3 da Fase 02 ("a preencher").
- Critério de priorização dos três riscos principais da Fase 01 (hoje "ações indevidas de agentes" aparece com probabilidade Média, enquanto outros riscos Altos ficam de fora). Escrever o critério ou ajustar a lista.
- RF06 (chave de API) contra "credencial do agente" (sessão Google do `agy`): atualizar o requisito na Fase 02.
- Rejeitar com comentário e a aplicação por arquivo estão na Fase 03, mas não nos requisitos da Fase 02.
- Tamanho do MVP: 23 dos 25 RFs são "Essenciais". Decidir se login com Google e email/senha, dois computadores com Supabase e o menu "Em breve" ficam mesmo no MVP.
- Aprovação "tudo ou nada": registrar como limitação conhecida ou prever aplicação parcial.
- Arquivos de alto risco no diff (`.vscode/`, scripts do `package.json`, hooks do Git, CI): hoje só são destacados. Decidir se exigem segunda confirmação, já que depois de aprovados rodam fora do contêiner.
- Rede do contêiner: hoje "limitar a saída, se possível". Decidir se vira requisito.

## 4. Depois da PoC (dependem dos resultados dos testes)

- **Contagem de tokens:** se o ACP do `agy` não informar consumo, "saber quanto custou" não se cumpre com o primeiro provedor. Decidir plano B (provedor com chave de API).
- **Termos do Google e do Antigravity:** conferir se permitem usar a sessão do `agy` por aplicativo de terceiros, em contêiner.
- **Editor Host:** roda como o mesmo usuário do Windows do processo principal, então a separação é por convenção, não por fronteira do sistema. Assumir como risco aceito ou reforçar (ambiente limpo no processo filho, segredos fora de arquivos legíveis).
- **`DATABASE_URL`:** o Prisma ignora RLS. Usar um papel de banco de menor privilégio, guardado no cofre.
- **Aplicação do patch:** definir aplicação atômica (temporário e renomear, ou journal de aplicação) e recuperação na reabertura. Acrescentar à máquina de estados o estado "Aplicando", as transições de FILE_CHANGED, UNSAVED_FILES e STORE_UNAVAILABLE, e o caso "Preparando" com o app fechado.
- **RNF11 (100% open source):** conflita com Docker Desktop e Antigravity. Reescrever a regra (componentes embutidos) ou abrir exceção.
- **RNF01 e RNF09:** metas dependem de medição. p95 com 30 amostras é fraco; usar mais amostras ou mediana e máximo.
- **RNF06:** timeout de 45 s pode dar falso erro em agente que pensa muito. Avaliar timeout de inatividade. **RN03:** o limite verificado a cada evento não pega agente travado; manter um timer independente.
- **Supabase:** conexão direta pode exigir IPv6 (conferir no plano atual); migrações talvez precisem passar pelo pooler. Validar Prisma com o pooler.
- **Google OAuth:** usar o navegador do sistema (loopback com PKCE), não webview embutida.
- **Cofre:** a sessão do `agy` provavelmente é um conjunto de arquivos. Definir o empacotamento cifrado e conferir limites do Credential Manager do Windows.
- **Docker no Windows:** medir memória (WSL2, contêiner, editor e Electron juntos) e a velocidade da cópia de trabalho em bind mount.
- **Banco:** unicidade em `event(execution_id, seq)`; RF25 garantido por índice único parcial ou lock local; `status` como enum e `payload` como `jsonb`.
- **Histórico:** definir o que se guarda do texto da tarefa e das respostas (pode conter segredos além de credenciais) e como recuperar acesso se Google e senha falharem.
- **Arquivo modificado durante a execução:** hoje descarta o resultado inteiro. Avaliar recusar só os arquivos em conflito.
