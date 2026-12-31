# Estrutura de Arquivos e Convenções (`file-structure`)

## Estrutura de pastas

```text
Negan/
├── docs/
│   ├── adr/                    # Decisões arquiteturais (ADR-001+)
│   ├── architecture/           # Documentação viva de arquitetura
│   ├── SOFTWARE-PLANNING.md    # Fase 01
│   ├── REQUIREMENT-ANALYSIS.md # Fase 02
│   ├── SOFTWARE-DESIGN.md      # Fase 03
│   └── PENDENCIAS.md           # Itens em aberto das revisões
├── poc/                        # Protótipos descartáveis da PoC (com README.md próprio)
│   └── ui/                     # Protótipo inicial em HTML/CSS/JS
├── public/
│   ├── logo/                   # Logo oficial do Negan
│   └── references/             # Imagens de referência visual
├── src/
│   ├── app/                    # Ponto de entrada único do Next.js App Router
│   ├── components/             # Componentes por domínio (auth, layout, chat, code, logs, codeburn, vault, settings, ui)
│   ├── types/                  # Tipos e contratos compartilhados de UI/domínio
│   ├── core/                   # (MVP) Casos de uso, máquina de estados, custos
│   ├── ports/                  # (MVP) Interfaces de portas do Core
│   ├── adapters/               # (MVP) Adaptadores concretos (ACP, Docker, Prisma, Vault, Editor)
│   ├── guard/                  # (MVP) Controle de cópia, limites e aplicação no projeto real
│   └── redactor/               # (MVP) Sanitização de segredos em logs e saídas
├── GEMINI.md                   # Regras permanentes do projeto
├── package.json                # Dependências com versões exatas fixadas
├── tsconfig.json               # TypeScript strict: true
└── next.config.ts              # Configuração do Next.js
```

> **Nota:** Pastas de topo fora da lista prevista no `GEMINI.md` não devem ser criadas sem aviso prévio.

## Convenções de código e nomenclatura

- **Idioma:** código, identificadores e commits em **inglês**; documentação e textos de interface em **português do Brasil**.
- **Arquivos:** sempre em `kebab-case` (ex.: `negan-shell.tsx`, `nav-icon.tsx`, `file-guard.ts`).
- **Tipos e componentes:** sempre em `PascalCase` (ex.: `NeganShell`, `NavIcon`, `ProviderPort`).
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- **Dependências:** sempre justificar antes de adicionar, informar a licença e fixar versões exatas no `package.json`.
