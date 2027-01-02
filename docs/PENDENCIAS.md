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
- Tamanho do MVP: **Decidido (01/01/2027)** — mantido o escopo completo do MVP (Google OAuth + email/senha + histórico sincronizado entre os dois PCs no Supabase + menu "Em breve").
- Aprovação "tudo ou nada": **Decidido (01/01/2027)** — a validação é sempre no final e a aprovação é **tudo ou nada** no MVP.
- Arquivos de alto risco no diff (`.vscode/`, scripts do `package.json`, hooks do Git, CI): **Decidido (01/01/2027)** — **sempre exigem segunda confirmação explícita** antes de aplicar.
- Rede do contêiner: hoje "limitar a saída, se possível". Decidir se vira requisito.

## 4. Depois da PoC (dependem dos resultados dos testes)

- **Contagem de tokens:** **Validado (01/01/2027)** — o ACP do `agy` devolve o consumo de tokens.
- **Termos do Google e do Antigravity:** conferir se permitem usar a sessão do `agy` por aplicativo de terceiros, em contêiner.
- **Editor Host:** roda como o mesmo usuário do Windows do processo principal, então a separação é por convenção, não por fronteira do sistema. Assumir como risco aceito ou reforçar (ambiente limpo no processo filho, segredos fora de arquivos legíveis).
- **`DATABASE_URL`:** o Prisma ignora RLS. Usar um papel de banco de menor privilégio, guardado no cofre.
- **Aplicação do patch:** definir aplicação atômica (temporário e renomear, ou journal de aplicação) e recuperação na reabertura. Acrescentar à máquina de estados o estado "Aplicando", as transições de FILE_CHANGED, UNSAVED_FILES e STORE_UNAVAILABLE, e o caso "Preparando" com o app fechado.
- **RNF11 (100% open source):** conflita com Docker Desktop e Antigravity. Reescrever a regra (componentes embutidos) ou abrir exceção.
- **RNF01 e RNF09:** metas dependem de medição. p95 com 30 amostras é fraco; usar mais amostras ou mediana e máximo.
- **RNF06:** timeout de 45 s pode dar falso erro em agente que pensa muito. Avaliar timeout de inatividade. **RN03:** o limite verificado a cada evento não pega agente travado; manter um timer independente.
- **Supabase:** **Validado (01/01/2027)** — `prisma db push` (Session Pooler porta 5432) e runtime `pg` (Transaction Pooler porta 6543) validados com TLS estrito (`rejectUnauthorized: true` + `src/prisma/prod-ca-2021.crt`) e `rls-lockdown.sql`.
- **Google OAuth:** **Validado (01/01/2027)** — implementado e validado no Electron via navegador do sistema (loopback `127.0.0.1` + PKCE `S256`).
- **Cofre:** a sessão do `agy` provavelmente é um conjunto de arquivos. Definir o empacotamento cifrado e conferir limites do Credential Manager do Windows.
- **Docker no Windows:** medir memória (WSL2, contêiner, editor e Electron juntos) e a velocidade da cópia de trabalho em bind mount *(daemon Docker Desktop não estava ativo na checagem de 01/01/2027 — pendente validação com daemon ligado)*.
- **Fluxo completo do MVP (Etapa 1–4):** **Validado em disco (01/01/2027)** — `runExecution` + `computeWorkspaceDiff` + `approveExecution` + `NodeFileAdapter` validados em `mvp-flow-integration.test.ts` (exclusão de `.env`, aplicação atômica e bloqueio por conflito no host). Playwright E2E aguarda aprovação para instalar `@playwright/test`.
- **Banco:** unicidade em `event(execution_id, seq)`; RF25 garantido por índice único parcial ou lock local; `status` como enum e `payload` como `jsonb`.
- **Histórico:** definir o que se guarda do texto da tarefa e das respostas (pode conter segredos além de credenciais) e como recuperar acesso se Google e senha falharem.
- **Arquivo modificado durante a execução:** **Decidido (01/01/2027)** — se o desenvolvedor editar o projeto real enquanto o agente roda na cópia, o Guard compara contra o estado atual e entrega **um diff único consolidado** para aprovação tudo-ou-nada (nada é aplicado sem aprovação).
