# Organização interna dos módulos

O Negan utiliza um monólito modular em Electron + Next.js. Cada módulo é dono de um contexto de negócio; as camadas abaixo são aplicadas conforme a complexidade real do contexto, sem criar diretórios vazios por convenção.

## `domain`

Modelo e regras de negócio independentes de framework e I/O: entidades, value objects, máquina de estados da execução, políticas de segurança (regras de falha fechada do Guard, classificação de arquivos sensíveis e de alto risco, limites de tokens/iterações/tempo), domain events, erros de domínio e contratos de repositório quando o domínio precisar deles.

Não importa Electron, Next.js, React, Prisma, Docker, SDKs externos, `server-only`, `node:*` ou variáveis de ambiente.

## `application`

Casos de uso e coordenação: use cases (iniciar execução, revisar diff, aprovar/rejeitar, interromper, consultar custos/logs), comandos, queries, DTOs de entrada/saída, application services e `ports` necessários para falar com infraestrutura ou outros contextos (`ProviderPort`, `FilePort`, `EditorPort`, `SandboxPort`, `StoragePort`, `VaultPort`).

Orquestra o domínio; não contém detalhes de persistência, Docker, ACP nem código de interface.

## `infrastructure`

Implementações técnicas: repositórios Prisma (PostgreSQL no Supabase), adaptador ACP (`utilityProcess`), adaptador Docker/proxy, Editor Host (`openvscode-server`), adaptador do Windows Credential Manager (`VaultPort`), sistema de arquivos local, criptografia e mappers de persistência.

Implementa contratos consumidos pelas camadas internas. O domínio não conhece essas implementações.

## `presentation`

Adaptadores de entrada/saída: Server Actions quando pertencentes ao módulo, Route Handlers/controllers, schemas de entrada (Zod), componentes React, hooks e view models específicos do módulo (`src/app/` e `src/components/`).

Valida formato e traduz protocolo; não é dona das regras de negócio.

## `shared`

Capacidades transversais da aplicação que não pertencem a um único domínio: database (Prisma), configuração, logging/observabilidade, Redator transversal de segredos, autenticação/sessão (Auth.js), contratos realmente compartilhados (Zod) e tratamento genérico de erros (`{ code, cause, action }`).

Não deve virar uma pasta de conveniência para regras de negócio.

## `lib`

Biblioteca técnica interna sem conhecimento da aplicação: primitivas de strings/números/arrays/objects, utilitários de diff/hash, validações genéricas, funções puras e pequenas bibliotecas independentes. Não deve importar módulos de negócio, `shared`, Electron, Next.js, Prisma ou provedores.

## Direção de dependências

`presentation -> application -> domain`.

`infrastructure` implementa ports definidos por `application` (ou contratos apropriados do domínio) e é conectada por composição na borda. `domain` não depende das outras camadas. Módulos não devem importar arquivos internos uns dos outros; integrações entre contextos devem ocorrer por contratos públicos e operações de aplicação.
