import type { GraphEdge, GraphNode, KnowledgeDocItem, NodeType } from "./knowledge-types";

const FEATURED_NODES: GraphNode[] = [
  {
    id: "negan-core",
    label: "Negan Core",
    type: "entity",
    x: 540,
    y: 340,
    r: 12,
    featured: true,
    summary: "Núcleo do monólito modular em portas e adaptadores; coordena execução, Guard e aprovação.",
  },
  {
    id: "guard",
    label: "Guard (Falha Fechada)",
    type: "entity",
    x: 390,
    y: 245,
    r: 10,
    featured: true,
    summary: "Ponto único de validação para escritas no projeto real; qualquer erro ou dúvida resulta em negação.",
  },
  {
    id: "redator",
    label: "Redator",
    type: "entity",
    x: 685,
    y: 242,
    r: 9.5,
    featured: true,
    summary: "Sanitiza todo texto vindo do agente antes de gravar, logar ou exibir na interface.",
  },
  {
    id: "vault",
    label: "Vault (Credential Manager)",
    type: "entity",
    x: 350,
    y: 360,
    r: 9.5,
    featured: true,
    summary: "Cofre nativo via Windows Credential Manager; nenhuma credencial recuperável fora do Cofre.",
  },
  {
    id: "docker-sandbox",
    label: "Docker Sandbox",
    type: "entity",
    x: 430,
    y: 465,
    r: 9.5,
    featured: true,
    summary: "Contêiner endurecido (não-root, --cap-drop=ALL, raiz RO) sobre cópia de trabalho sem sensíveis.",
  },
  {
    id: "adaptador-acp",
    label: "Adaptador ACP",
    type: "entity",
    x: 585,
    y: 480,
    r: 9.5,
    featured: true,
    summary: "Único módulo que conhece os métodos ACP; roda isolado em UtilityProcess separado.",
  },
  {
    id: "auth-jwt",
    label: "Auth.js (JWT)",
    type: "entity",
    x: 725,
    y: 355,
    r: 9.5,
    featured: true,
    summary: "Autenticação exclusiva via JWT, Google OAuth (loopback + PKCE) e bcryptjs com sessionVersion.",
  },
  {
    id: "prisma-pg",
    label: "Prisma 7 + PostgreSQL",
    type: "entity",
    x: 705,
    y: 458,
    r: 9.5,
    featured: true,
    summary: "Persistência no Supabase exclusivamente como banco PostgreSQL com RLS lockdown e TLS estrito.",
  },
  {
    id: "webcontentsview",
    label: "WebContentsView",
    type: "project",
    x: 392,
    y: 155,
    r: 9,
    featured: true,
    summary: "Embute openvscode-server isolado no Electron em 127.0.0.1 com porta aleatória e token de sessão.",
  },
  {
    id: "regras-01-11",
    label: "Regras 01–11",
    type: "reference",
    x: 655,
    y: 150,
    r: 9,
    featured: true,
    summary: "Restrições permanentes de segurança, limite de 500 linhas, arquitetura limpa, Vitest e commits.",
  },
  {
    id: "adrs-0001-0013",
    label: "ADRs 0001–0013",
    type: "decision",
    x: 535,
    y: 195,
    r: 10,
    featured: true,
    summary: "Registros de decisão arquitetural que fundamentam o MVP do Negan.",
  },
];

const SUPPORTING_SEEDS: Array<{ id: string; label: string; type: NodeType; hub: string; summary: string }> = [
  {
    id: "mod-execution",
    label: "src/modules/execution",
    type: "project",
    hub: "negan-core",
    summary: "Casos de uso de execução do agente, cálculo de custo, limites de tokens e estado do ciclo.",
  },
  {
    id: "mod-guard",
    label: "src/modules/guard",
    type: "project",
    hub: "guard",
    summary: "Políticas de bloqueio, detecção de symlinks, path traversal e revisão de diff.",
  },
  {
    id: "mod-redactor",
    label: "src/modules/redactor",
    type: "project",
    hub: "redator",
    summary: "Regras de mascaramento de segredos, tokens e caminhos sensíveis em saídas do agente.",
  },
  {
    id: "mod-vault",
    label: "src/modules/vault",
    type: "project",
    hub: "vault",
    summary: "Adaptador do Windows Credential Manager implementando VaultPort.",
  },
  {
    id: "mod-auth",
    label: "src/modules/auth",
    type: "project",
    hub: "auth-jwt",
    summary: "Validação de senha (12 chars / 72 bytes UTF-8), bcryptjs custo 12 e sessionVersion.",
  },
  {
    id: "mod-editor",
    label: "src/modules/editor",
    type: "project",
    hub: "webcontentsview",
    summary: "Coordenação opcional do EditorPort sem acoplar o fluxo principal de diff e aprovação.",
  },
  {
    id: "electron-main",
    label: "electron/main.mjs",
    type: "project",
    hub: "webcontentsview",
    summary: "Processo principal Electron com contextIsolation, sandbox, preload mínimo e WebContentsView.",
  },
  {
    id: "electron-ipc",
    label: "electron/ipc-handlers.mjs",
    type: "project",
    hub: "electron-main",
    summary: "Handlers IPC seguros entre renderer e processo principal em 127.0.0.1.",
  },
  {
    id: "electron-oauth",
    label: "electron/google-oauth-loopback.mjs",
    type: "project",
    hub: "auth-jwt",
    summary: "Fluxo OAuth Google no navegador do sistema via loopback HTTP e PKCE.",
  },
  {
    id: "port-provider",
    label: "ProviderPort",
    type: "entity",
    hub: "adaptador-acp",
    summary: "Contrato de provedor de IA consumido pelo Core sem depender do protocolo ACP.",
  },
  {
    id: "port-sandbox",
    label: "SandboxPort",
    type: "entity",
    hub: "docker-sandbox",
    summary: "Contrato para criação, execução e encerramento limpo de contêineres isolados.",
  },
  {
    id: "port-file",
    label: "FilePort",
    type: "entity",
    hub: "guard",
    summary: "Contrato de leitura e escrita controlada no workspace validada pelo Guard.",
  },
  {
    id: "port-storage",
    label: "StoragePort",
    type: "entity",
    hub: "prisma-pg",
    summary: "Contrato de persistência de projetos, execuções e histórico por usuário.",
  },
  {
    id: "adr-0001",
    label: "ADR-0001 Monólito Modular",
    type: "decision",
    hub: "adrs-0001-0013",
    summary: "Arquitetura em portas e adaptadores dentro do shell Electron + Next.js.",
  },
  {
    id: "adr-0002",
    label: "ADR-0002 OpenVSCode Server",
    type: "decision",
    hub: "webcontentsview",
    summary: "VS Code embutido via openvscode-server em WebContentsView separada (nunca iframe).",
  },
  {
    id: "adr-0003",
    label: "ADR-0003 Adaptador ACP",
    type: "decision",
    hub: "adaptador-acp",
    summary: "Comunicação com agy via Agent Client Protocol em processo isolado.",
  },
  {
    id: "adr-0004",
    label: "ADR-0004 Guard Falha Fechada",
    type: "decision",
    hub: "guard",
    summary: "Toda escrita real passa pelo Guard; erro ou dúvida resulta em negação registrada.",
  },
  {
    id: "adr-0005",
    label: "ADR-0005 Contêiner em Cópia",
    type: "decision",
    hub: "docker-sandbox",
    summary: "Agente opera em contêiner Docker sobre cópia limpa, sem montar o projeto real.",
  },
  {
    id: "adr-0007",
    label: "ADR-0007 Cofre do Sistema",
    type: "decision",
    hub: "vault",
    summary: "Credenciais recuperáveis armazenadas exclusivamente no Windows Credential Manager.",
  },
  {
    id: "adr-0009",
    label: "ADR-0009 Diff e Aprovação",
    type: "decision",
    hub: "negan-core",
    summary: "Fluxo de revisão, aprovação e rejeição independente do Editor Host.",
  },
  {
    id: "adr-0010",
    label: "ADR-0010 PostgreSQL + Prisma 7",
    type: "decision",
    hub: "prisma-pg",
    summary: "Uso do Supabase apenas como PostgreSQL via Prisma 7, pooler e RLS lockdown.",
  },
  {
    id: "adr-0011",
    label: "ADR-0011 Auth.js + PKCE",
    type: "decision",
    hub: "auth-jwt",
    summary: "Auth.js (JWT) com Google OAuth loopback + PKCE e senha opcional com vinculação verificada.",
  },
  {
    id: "adr-0012",
    label: "ADR-0012 Next.js Local",
    type: "decision",
    hub: "electron-main",
    summary: "Interface servida localmente em 127.0.0.1 com porta aleatória e CSP restritiva.",
  },
  {
    id: "adr-0013",
    label: "ADR-0013 UI sem Extras",
    type: "decision",
    hub: "adrs-0001-0013",
    summary: "App Router enxuto com Tailwind e Lucide sem dependências pesadas desnecessárias.",
  },
  {
    id: "doc-planning",
    label: "docs/SOFTWARE-PLANNING.md",
    type: "reference",
    hub: "regras-01-11",
    summary: "Fase 01: visão do MVP, ciclo abrir-pedir-revisar-aprovar e controle de custos.",
  },
  {
    id: "doc-requirements",
    label: "docs/REQUIREMENT-ANALYSIS.md",
    type: "reference",
    hub: "regras-01-11",
    summary: "Fase 02: requisitos funcionais (RF01–RF20) e critérios de aceitação.",
  },
  {
    id: "doc-design",
    label: "docs/SOFTWARE-DESIGN.md",
    type: "reference",
    hub: "negan-core",
    summary: "Fase 03: design modular, contratos de erro {code, cause, action} e segurança.",
  },
  {
    id: "doc-deps",
    label: "docs/architecture/dependency-rules.md",
    type: "reference",
    hub: "mod-execution",
    summary: "Direção de dependências: presentation -> application -> domain.",
  },
  {
    id: "doc-layering",
    label: "docs/architecture/layering.md",
    type: "reference",
    hub: "mod-execution",
    summary: "Separação estrita entre domínio puro, casos de uso, portas e adaptadores.",
  },
  {
    id: "agents-skills",
    label: ".agents/skills/",
    type: "reference",
    hub: "regras-01-11",
    summary: "Skills de engenharia do Negan: add-crud-feature, add-unit-test, code-review, setup-auth.",
  },
  {
    id: "doc-changelog",
    label: "docs/CHANGELOG.md",
    type: "reference",
    hub: "regras-01-11",
    summary: "Registro cronológico de funcionalidades, correções e decisões técnicas.",
  },
  {
    id: "poc-acp",
    label: "PoC 1: agy via ACP + Docker",
    type: "meeting",
    hub: "adaptador-acp",
    summary: "Validação do protocolo ACP em contêiner Docker com retorno de contagem de tokens.",
  },
  {
    id: "poc-oauth",
    label: "PoC 2: Google Loopback PKCE",
    type: "meeting",
    hub: "auth-jwt",
    summary: "Validação do login Google no Electron abrindo o navegador do sistema com PKCE.",
  },
  {
    id: "poc-shell",
    label: "PoC 3: Electron + WebContentsView",
    type: "meeting",
    hub: "electron-main",
    summary: "Validação do shell desktop em 127.0.0.1 embutindo openvscode-server isolado.",
  },
  {
    id: "poc-prisma",
    label: "PoC 4: Prisma 7 + RLS Lockdown",
    type: "meeting",
    hub: "prisma-pg",
    summary: "Validação de conexão ao pooler Supabase com TLS estrito e revogação anon/authenticated.",
  },
  {
    id: "audit-security",
    label: "Auditoria Regra 01 e 09",
    type: "meeting",
    hub: "guard",
    summary: "Verificação contínua de fronteiras server-only, Zod, Vitest e limite de 500 linhas.",
  },
];

export const NEGAN_DOCS: KnowledgeDocItem[] = [
  { title: "docs/SOFTWARE-PLANNING.md", category: "Fase 01 · Planejamento", updated: "Validado", ref: "MVP & Escopo" },
  { title: "docs/REQUIREMENT-ANALYSIS.md", category: "Fase 02 · Requisitos", updated: "Validado", ref: "RF01–RF20" },
  { title: "docs/SOFTWARE-DESIGN.md", category: "Fase 03 · Arquitetura", updated: "Validado", ref: "Portas & Erros" },
  { title: "docs/adr/0004-guard-ponto-unico-falha-fechada.md", category: "ADR · Segurança", updated: "Ativo", ref: "Guard" },
  { title: "docs/adr/0010-postgresql-supabase-prisma.md", category: "ADR · Banco", updated: "Ativo", ref: "Prisma 7 + RLS" },
  { title: "docs/adr/0011-authjs-google-oauth-senha-opcional.md", category: "ADR · Autenticação", updated: "Ativo", ref: "Auth.js JWT" },
  { title: "docs/architecture/dependency-rules.md", category: "Arquitetura Limpa", updated: "Ativo", ref: "Regra 06" },
  { title: "GEMINI.md", category: "Governança", updated: "Permanente", ref: "Regras 01–11" },
];

export function buildGraphData() {
  const nodes: GraphNode[] = [...FEATURED_NODES];
  const cx = 540;
  const cy = 340;

  SUPPORTING_SEEDS.forEach((seed, idx) => {
    const angle = idx * 2.39996 + (idx % 3) * 0.12;
    const radius = 135 + ((idx * 29) % 165);
    nodes.push({
      id: seed.id,
      label: seed.label,
      type: seed.type,
      x: Math.round(cx + Math.cos(angle) * radius * 1.18),
      y: Math.round(cy + Math.sin(angle) * radius * 0.88),
      r: seed.type === "project" ? 5.2 : 4.4,
      summary: seed.summary,
    });
  });

  const edges: GraphEdge[] = [
    ...FEATURED_NODES.filter((n) => n.id !== "negan-core").map((n) => ({ source: "negan-core", target: n.id })),
    { source: "guard", target: "docker-sandbox" },
    { source: "guard", target: "redator" },
    { source: "adaptador-acp", target: "docker-sandbox" },
    { source: "adaptador-acp", target: "redator" },
    { source: "vault", target: "auth-jwt" },
    { source: "vault", target: "prisma-pg" },
    { source: "regras-01-11", target: "adrs-0001-0013" },
  ];

  for (const seed of SUPPORTING_SEEDS) {
    edges.push({ source: seed.id, target: seed.hub });
    if (seed.hub !== "negan-core") {
      edges.push({ source: seed.id, target: "negan-core" });
    }
  }

  const orbitals: Array<{ x: number; y: number; r: number }> = [];
  for (const [count, start, step, rx, ry] of [
    [10, -1.15, 0.085, 315, 270],
    [8, 2.45, 0.095, 320, 275],
    [7, 0.68, 0.09, 318, 272],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = start + i * step;
      orbitals.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, r: i % 3 === 0 ? 2.2 : 1.6 });
    }
  }

  return { nodes, edges, orbitals };
}
