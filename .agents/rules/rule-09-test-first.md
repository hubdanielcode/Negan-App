---
name: rule-09-test-first
description: Padrões de testes unitários com Vitest e cobertura obrigatória dos módulos críticos do Negan.
trigger: always_on
---

# Regra 09 - Testes com Vitest

Antes de concluir qualquer tarefa de código de domínio/MVP, correção de bug ou regra de segurança, verifique a implementação contra as restrições abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para criação ou alteração de regras de negócio em `src/core/`, `src/guard/`, `src/redactor/`, `src/lib/`, schemas Zod, cálculo de custos, limites, hashes e contratos de portas/adaptadores. *(Prototipagem descartável em `poc/` e ajustes puramente visuais de estilo/cópia na interface ficam isentos até o início dos testes E2E com Playwright.)*

## O Que Esta Regra Protege

Garante que os pontos críticos de segurança e controle financeiro do Negan (**Guard**, **limites**, **custo**, **hash**, **arquivos sensíveis** e **Redator**) nunca regridam e permaneçam testáveis sem depender de Docker, Electron ou banco real.

## Relação com Outras Regras

Complementa a **Regra 06** (núcleo puro testável sem I/O) e a **Regra 08** (caminhos de erro e falha fechada testados).

## Restrições Inegociáveis

### 1. Stack de Testes do Projeto (`GEMINI.md`, seções 3 e 6)

- O runner oficial de testes unitários e de contrato do Negan é o **Vitest** (nunca instale Jest, Mocha ou Chai; **Playwright** entra depois apenas para E2E quando houver fluxo completo).
- Escreva os testes **junto com o código** no MVP. Guard, limites (tokens, iterações, tempo), custo, verificação de hash, exclusão de arquivos sensíveis e Redator exigem teste unitário obrigatório.

### 2. Determinismo e Isolamento

- Testes unitários nunca acessam o banco real do Supabase, a rede externa, o Docker real ou o Credential Manager real — use fakes/mocks das `Ports` e dados explicitamente falsos.
- Passe relógio (`now`) e valores aleatórios por argumento para manter os testes determinísticos.
- Nunca use valores reais de `.env` ou segredos em testes; restaure qualquer estado alterado em `finally`.

### 3. Cobertura de Borda e Falha Fechada

- Cubra sempre: caminho feliz, limites de borda (ex.: 11 vs 12 chars e >72 bytes na senha; estouro de tokens/iterações), entrada inválida e caminho de falha (incluindo negação em caso de erro/dúvida no Guard e recusa de links simbólicos/path traversal).
- Nunca enfraqueça asserções, nem use `.skip` ou `.only` para fazer o suite passar.

## Auditoria Obrigatória

1. Confirme que módulos críticos (`Guard`, `Redator`, `Custos`, `Limites`, `Hash`, `Schemas Zod`) possuem testes unitários cobrindo bordas e falhas.
2. Confirme que nenhum teste toca o banco real, rede externa ou segredos reais.
3. Execute `npm run typecheck` e os testes configurados (`npm test`) e informe o resultado real.

## Princípio Final

Código de segurança sem teste que prove a negação na falha é apenas uma suposição. Teste o núcleo puro e as bordas críticas junto com a implementação.
