# Visão Geral do Sistema (`system-overview`)

O **Negan** é uma plataforma pessoal de engenharia de software para Windows (um único desenvolvedor, sincronizada em até dois computadores) construída como um **monolito modular em Electron** seguindo o padrão de **Portas e Adaptadores** (`Hexagonal Architecture`).

## Princípio central

O agente de IA trabalha livremente dentro de um **contêiner Docker isolado** sobre uma **cópia de trabalho** (sem arquivos sensíveis). Nada altera o projeto real sem passar pelo **Guard** após aprovação explícita do desenvolvedor na interface.

## Diagrama de alto nível

```mermaid
flowchart TB
  dev(["Desenvolvedor"])

  subgraph app["Aplicativo Electron (monolito modular)"]
    ui["UI em Next.js (src/app + src/components)"]
    core["Servidor local Next.js + Core<br/>Auth.js, execução, Guard, Redator, custos"]
    acp["Processo do adaptador ACP<br/>utilityProcess (valida saída com Zod)"]
    editor["Editor Host<br/>openvscode-server em WebContentsView"]
    vault["Cofre (Windows Credential Manager)"]
  end

  copy["Cópia de trabalho<br/>sem arquivos sensíveis"]
  subgraph sandbox["Rede interna + Contêiner Docker por execução"]
    agent["Agente (Antigravity via ACP)"]
    proxy["Proxy de saída (allowlist)"]
  end
  files["Pasta real do projeto"]
  store[("PostgreSQL no Supabase (Prisma)")]

  dev --> ui
  dev --> editor
  ui <--> core
  core <-->|"Prisma sobre TLS"| store
  core <--> vault
  core -->|"cria cópia"| copy
  core <-->|"Guard compara e aplica"| files
  core <-->|"extensão-ponte"| editor
  editor <--> files
  core <-->|"eventos validados"| acp
  acp <-->|"ACP JSON-RPC"| agent
  agent <--> copy
  agent --> proxy
```

## Processos em execução

| Processo | O que roda | Isolamento |
| --- | --- | --- |
| **Main do Electron** | Shell, servidor Next.js (`127.0.0.1`), Auth.js, Core, Guard, Redator, Prisma e adaptadores | Único processo com acesso ao banco, cofre e Docker |
| **Adaptador ACP** | `utilityProcess` que conversa com o agente e valida a saída com Zod | Sem acesso ao banco, ao cofre ou à pasta real |
| **Editor Host** | `openvscode-server` em processo filho (`127.0.0.1`, porta aleatória, token por sessão) | Abre a pasta real; sem acesso ao banco, cofre ou Docker |
| **Renderer (UI)** | Telas React servidas pelo Next.js (`src/app` + `src/components`) | Sem acesso ao Node; comunica-se via rotas/Server Actions |
| **Visão do editor** | `WebContentsView` na aba **Código** | Sem `nodeIntegration`, sem preload, restrita à origem do Editor Host |
| **Contêiner do agente** | Agente e comandos de build/teste | Usuário não-root, `--cap-drop=ALL`, raiz somente leitura, só vê a cópia |
| **Contêiner proxy** | Proxy de saída com allowlist | Única rota de rede do agente |

## Documentos relacionados

- Decisões arquiteturais: `docs/adr/` (`ADR-001` a `ADR-013`)
- Detalhamento completo de design: `docs/SOFTWARE-DESIGN.md`
