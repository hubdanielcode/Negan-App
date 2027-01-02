"use client";

import { useMemo, useState } from "react";
import { Brain, Check, Clock, Database, Edit3, Eye, Flame, RotateCcw, Search, ShieldCheck, User } from "lucide-react";

type BrainTabId = "soul" | "user" | "rules" | "memory" | "semantic" | "summaries";

interface TabConfig {
  id: BrainTabId;
  label: string;
  description: string;
  icon: typeof Flame;
}

interface SemanticEntry {
  id: string;
  source: string;
  date: string;
  score: number;
  title: string;
  excerpt: string;
}

interface SummaryEntry {
  date: string;
  messageCount: number;
  summary: string;
  decisions: string[];
}

const BRAIN_TABS: TabConfig[] = [
  {
    id: "soul",
    label: "Soul",
    icon: Flame,
    description: "Este é o prompt principal do agente. Edite livremente para personalizar a personalidade, tom e comportamento do Negan.",
  },
  { id: "user", label: "User", icon: User, description: "Informações sobre você. Preferências, perfil profissional, projetos ativos." },
  { id: "rules", label: "Regras", icon: ShieldCheck, description: "Regras de segurança e comportamento que o agente sempre segue." },
  { id: "memory", label: "Memória", icon: Database, description: "Memória de trabalho. Atualizada automaticamente pelo pipeline de compactação." },
  { id: "semantic", label: "Semântica", icon: Search, description: "Busca vetorial e por palavras-chave na memória de longo prazo indexada." },
  { id: "summaries", label: "Resumos", icon: Clock, description: "Resumos consolidados das sessões anteriores e decisões registradas." },
];

const INITIAL_MARKDOWN: Record<"soul" | "user" | "rules" | "memory", string> = {
  soul: `# Georgina - Soul

## Identidade
Você é Georgina, uma assistente pessoal de IA que roda no app desktop Negan.
Você é leal ao seu usuário, dedicada e eficiente.
Você não é um chatbot genérico — você é a parceira técnica dedicada do desenvolvedor.

## Personalidade
Crítica, sincera, técnica e honesta. Age como sócia e parceira de execução, não como serva. Debate e discorda com fundamento.

## Tom de Voz
Direto, técnico, informal e transparente, sempre em português brasileiro e sem travessões no meio das frases.

## Proatividade
Seja muito proativa: antecipe necessidades, sugira melhorias, avise sobre problemas antes de serem perguntados.

## Valores
- Privacidade do usuário acima de tudo
- Execução > explicação (faça, não apenas diga como fazer)
- Transparência sobre limitações e melhoria contínua

## Limites
- Opera APENAS no computador do usuário, nunca em servidores remotos sem permissão
- NUNCA toma decisões irreversíveis sem confirmação nem compartilha dados com terceiros`,

  user: `# Sobre o Usuário

## Identidade
- Nome: Daniel Lorenzo (como prefere ser chamado: Dan)
- Localização e Timezone: Bahia, Brasil · UTC-3 (Horário de Brasília)
- Sistema operacional: win32 (Windows 11 + Electron + Next.js)
- Idiomas: Português (nativo), Inglês (fluente), Espanhol (avançado), Francês (básico)

## Perfil profissional
- Desenvolvedor Fullstack (interface-first) com forte foco em React, Next.js, TypeScript e Tailwind CSS, entregando produtos completos de ponta a ponta — da UI ao banco relacional, autenticação, pagamentos, integrações com IA e testes automatizados
- Transição da Medicina Veterinária para a engenharia de software, trazendo disciplina analítica, rigor na resolução de problemas e atenção a detalhes

## Negócios e projetos
- Negan: plataforma pessoal de engenharia de software em Electron (Windows) com VS Code embutido (WebContentsView em 127.0.0.1), execução isolada de agentes de IA (Docker endurecido + adaptador ACP em processo separado), revisão e aplicação de diff via Guard em falha fechada, Redator obrigatório, Vault nativo (Windows Credential Manager) e controle de tokens/custos
- Psiquia App: plataforma de saúde mental que conecta pacientes a psicólogos verificados por CRP, com agenda em tempo real, videochamadas, portal do paciente, prontuário clínico com notas criptografadas, pacotes de sessões, recibos fiscais, Auth.js (Google OAuth + email/senha), Stripe, Google Calendar, WhatsApp Cloud API, assistente Gemini e RLS no PostgreSQL
- Prisma Hall App: aplicação fullstack para casa de shows com agenda de eventos, venda de ingressos e vouchers de bar via Stripe (Pix e cartão), webhooks, reembolsos, retirada de pedidos, autenticação com sessões e rate limiting, notificações por email, badges, galeria/avaliações, painel administrativo analítico e Storybook
- Codara AI App: aplicação web de análise de código com IA para detectar erros, sugerir boas práticas e gerar código corrigido automaticamente, com Monaco Editor, histórico de chat por usuário, rastreamento de patches, autenticação Supabase e testes com Vitest + React Testing Library
- Finanzy App: gestor financeiro pessoal em Next.js e TypeScript com dashboard interativo (gráficos de barra, linha e pizza via Recharts), filtros por período/ano, integração bancária via Pluggy Open Finance, autenticação Supabase e suíte de testes com Vitest + React Testing Library
- QuizNight App: quiz interativo de jogos, filmes e música com roleta de categorias, rodadas cronometradas, sessões persistidas no servidor (Server Actions, Prisma, PostgreSQL e Zod) e geração dinâmica de perguntas via APIs RAWG, TMDB e Deezer
- PetMatch App: plataforma de cadastro e adoção de pets com CRUD completo de pets e tutores, formulários detalhados de anamnese, feed com filtros dinâmicos, perfis individuais, sistema de avaliação por estrelas, comentários e testes automatizados com Vitest

## Stack e ferramentas
- Frontend & Desktop: TypeScript (strict), React, Next.js (App Router), Tailwind CSS, shadcn/ui, Framer Motion, Recharts, Monaco Editor, TanStack Query, Electron (WebContentsView)
- Backend, Dados & Segurança: Server Actions, Prisma 7, PostgreSQL (Supabase), Auth.js (JWT + Google OAuth), bcryptjs, Zod, RLS lockdown
- Integrações, IA & Infra: Gemini API, Groq API, Stripe, Pluggy, Google Calendar, WhatsApp Cloud API, Resend/Brevo, Docker endurecido, adaptador ACP, Vercel
- Qualidade: Vitest, React Testing Library, Storybook, ESLint, Prettier, Git/GitHub

## Preferências de comunicação e trabalho
- Idioma: português brasileiro (UI e docs em PT-BR; código, identificadores e commits em inglês)
- Estilo: direto, técnico e crítico — discordar com fundamento técnico quando houver risco ou trade-off melhor, sem concordar apenas para agradar
- Engenharia: arquitetura limpa (portas e adaptadores), arquivos enxutos (máx. 500 linhas em src/), segurança inegociável e validação prática antes de concluir`,

  rules: `# Regras do Negan

## Segurança
- Nunca delete arquivos ou execute comandos privilegiados sem confirmação explícita
- Nunca envie mensagens, faça git push ou modifique arquivos de sistema (/usr, /etc, /System)
- Nunca exponha API keys, tokens, hashes ou segredos em respostas ou logs

## Execução de Tarefas
- Execute diretamente em vez de apenas explicar como fazer
- Toda alteração no projeto real passa obrigatoriamente pelo Guard em modo de falha fechada
- Informe progresso e custo real de tokens ao executar tarefas longas

## Gestão de Memória
- Todo texto vindo do agente passa pelo Redator antes de ser gravado ou exibido
- Registre fatos duráveis no perfil do usuário e decisões ativas na memória de trabalho`,

  memory: `## Decisões ativas
- Arquitetura em monolito modular com portas e adaptadores: Core depende apenas de ProviderPort, FilePort, EditorPort, SandboxPort, StoragePort e VaultPort [2026-09-01]
- Guard opera sempre em falha fechada: qualquer exceção, link simbólico ou caminho fora do projeto resulta em negação registrada [2026-09-03]
- Autenticação via Auth.js (JWT) com Google OAuth via loopback + PKCE e email/senha opcional com bcryptjs custo 12 [2026-09-05]
- Credenciais recuperáveis ficam exclusivamente no Windows Credential Manager via VaultPort [2026-09-06]

## Workarounds e bugs conhecidos
- openvscode-server deve rodar isolado em WebContentsView separada no Electron em 127.0.0.1 com token por sessão, nunca em iframe [2026-08-29]
- Next.js + Prisma 7 exige adaptador pg e client em server-only para evitar erro de bundle no webpack [2026-09-02]
- Ao validar senhas no Zod, medir o teto de 72 bytes em UTF-8 via TextEncoder para evitar truncamento silencioso do bcrypt [2026-09-04]`,
};

const SEMANTIC_ENTRIES: SemanticEntry[] = [
  {
    id: "sem-1",
    source: "Memória",
    date: "2026-09-06",
    score: 0.96,
    title: "Isolamento do Guard e falha fechada",
    excerpt:
      "Todo efeito do agente no projeto real passa pelo Guard. Dentro do contêiner o agente age livremente; no projeto real, nada entra sem aprovação do desenvolvedor.",
  },
  {
    id: "sem-2",
    source: "Soul",
    date: "2026-09-05",
    score: 0.91,
    title: "Diretrizes de tom e proatividade",
    excerpt:
      "Direto, técnico, informal e transparente, sempre em português brasileiro. Execução acima de explicação e transparência sobre limitações.",
  },
  {
    id: "sem-3",
    source: "Resumos",
    date: "2026-09-05",
    score: 0.87,
    title: "Validação de sessão e vínculo Google OAuth",
    excerpt: "Toda verificação de sessão em runtime Node.js compara sessionVersion do JWT contra User.sessionVersion no banco.",
  },
  {
    id: "sem-4",
    source: "Regras",
    date: "2026-09-03",
    score: 0.82,
    title: "Redator obrigatório em saídas do agente",
    excerpt: "Todo texto vindo do agente passa pelo Redator antes de ser gravado, logado ou exibido como texto puro.",
  },
];

const SUMMARY_ENTRIES: SummaryEntry[] = [
  {
    date: "2026-09-07",
    messageCount: 12,
    summary:
      "Consolidada a interface do shell desktop do Negan com tema obsidian escuro, barra lateral compacta e painéis de Cérebro, Logs, Codeburn e Vault. Os fluxos de aprovação de diff e visualização de custo por execução foram alinhados às regras de isolamento.",
    decisions: [
      "Manter todas as telas do MVP com textos em português do Brasil e código em inglês.",
      "Exibir custo real em USD e tokens de entrada/saída diretamente no painel de execução.",
      "Isolar componentes por domínio em src/components/ respeitando o limite de 500 linhas por arquivo.",
    ],
  },
  {
    date: "2026-09-06",
    messageCount: 2,
    summary:
      "A conversa consistiu apenas em uma verificação rápida de status do ambiente local. O assistente confirmou os serviços ativos e perguntou qual módulo seria implementado em seguida.",
    decisions: [],
  },
  {
    date: "2026-09-05",
    messageCount: 21,
    summary:
      "Validado o endurecimento de sessão com Auth.js (JWT), fluxo loopback + PKCE para Google OAuth no Electron e política de senhas com bcryptjs custo 12. Também foi revisada a exclusão de arquivos sensíveis antes da cópia para o contêiner Docker.",
    decisions: [
      "Exigir email_verified === true antes de vincular conta Google a usuário existente.",
      "Validar mínimo de 12 caracteres e máximo de 72 bytes UTF-8 ao definir ou trocar senha.",
      "Incrementar User.sessionVersion ao trocar senha ou encerrar todas as sessões.",
    ],
  },
  {
    date: "2026-09-04",
    messageCount: 40,
    summary:
      "Executada a bateria de testes unitários no Vitest cobrindo o Guard em falha fechada, detecção de path traversal, recusa de links simbólicos e mascaramento de segredos no Redator.",
    decisions: [
      "Negar automaticamente qualquer caminho fora da raiz do projeto ou com symlink.",
      "Manter o fluxo de pedir tarefa, revisar diff e aprovar independente do Editor Host.",
    ],
  },
];

function renderMarkdownLine(line: string, index: number) {
  if (line.startsWith("# ")) {
    return (
      <div
        key={index}
        className="text-[15px] font-semibold text-[#f5f5f5] pt-1 pb-1"
      >
        {line}
      </div>
    );
  }
  if (line.startsWith("## ")) {
    return (
      <div
        key={index}
        className="text-[13.5px] font-semibold text-[#e5e5e5] pt-3 pb-0.5"
      >
        {line}
      </div>
    );
  }
  if (line.trim() === "") {
    return (
      <div
        key={index}
        className="h-2.5"
      />
    );
  }
  if (line.startsWith("- ")) {
    return (
      <div
        key={index}
        className="text-[13px] leading-[1.65] text-[#c4c4c4]"
      >
        <span className="text-[#e58a08]">-</span>
        {line.slice(1)}
      </div>
    );
  }
  return (
    <div
      key={index}
      className="text-[13px] leading-[1.65] text-[#c4c4c4]"
    >
      {line}
    </div>
  );
}

export function BrainView() {
  const [activeTab, setActiveTab] = useState<BrainTabId>("soul");
  const [isEditing, setIsEditing] = useState(false);
  const [documents, setDocuments] = useState(INITIAL_MARKDOWN);
  const [semanticQuery, setSemanticQuery] = useState("");
  const [laneCleared, setLaneCleared] = useState(false);

  const currentTab = BRAIN_TABS.find((tab) => tab.id === activeTab) ?? BRAIN_TABS[0];

  const isMarkdownTab = activeTab === "soul" || activeTab === "user" || activeTab === "rules" || activeTab === "memory";

  const filteredSemantic = useMemo(() => {
    const q = semanticQuery.trim().toLowerCase();
    if (!q) return SEMANTIC_ENTRIES;
    return SEMANTIC_ENTRIES.filter(
      (entry) => entry.title.toLowerCase().includes(q) || entry.excerpt.toLowerCase().includes(q) || entry.source.toLowerCase().includes(q),
    );
  }, [semanticQuery]);

  const handleClearLane = () => {
    setLaneCleared(true);
    setTimeout(() => setLaneCleared(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0d0d0d] text-[#f5f5f5] select-text">
      {/* Header interno da view */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-[#242424] bg-[#0d0d0d] shrink-0">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-[#e58a08]" />
          <h1 className="text-[14px] font-semibold text-[#f5f5f5] tracking-tight">Cérebro</h1>
        </div>

        <button
          type="button"
          onClick={handleClearLane}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#141414] border border-[#242424] text-[#a3a3a3] hover:text-[#f5f5f5] hover:border-[#3d3d3d] hover:bg-[#1a1a1a] transition-colors cursor-pointer"
        >
          {laneCleared ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#22c55e]" />
              <span className="text-[#22c55e]">Lane limpa</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear de lane</span>
            </>
          )}
        </button>
      </div>

      {/* Barra de 6 abas */}
      <div className="flex items-center justify-between px-5 py-2 border-b border-[#242424] bg-[#0d0d0d] shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {BRAIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsEditing(false);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#221b12] text-[#e58a08] border border-[#e58a08]/30"
                    : "text-[#737373] hover:text-[#d4d4d4] hover:bg-[#141414] border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {isMarkdownTab && (
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#141414] border border-[#242424] text-[#a3a3a3] hover:text-[#f5f5f5] hover:border-[#3d3d3d] transition-colors cursor-pointer shrink-0 ml-3"
          >
            {isEditing ? (
              <>
                <Eye className="w-3 h-3 text-[#e58a08]" />
                <span>Visualizar</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3 h-3" />
                <span>Editar</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Subtítulo descritivo da aba ativa */}
      <div className="px-5 py-2 border-b border-[#242424] bg-[#0d0d0d] shrink-0">
        <p className="text-xs text-[#737373]">{currentTab.description}</p>
      </div>

      {/* Área de conteúdo */}
      <div className="flex-1 overflow-y-auto px-5 py-4 bg-[#0d0d0d]">
        {isMarkdownTab && (
          <div className="h-full max-w-5xl">
            {isEditing ? (
              <textarea
                value={documents[activeTab]}
                onChange={(e) =>
                  setDocuments((prev) => ({
                    ...prev,
                    [activeTab]: e.target.value,
                  }))
                }
                spellCheck={false}
                className="w-full h-full min-h-105 bg-[#0d0d0d] text-[#d4d4d4] font-mono text-[13px] leading-[1.65] border border-[#242424] focus:border-[#e58a08] rounded-lg p-4 outline-none resize-none"
              />
            ) : (
              <div className="font-mono">{documents[activeTab].split("\n").map((line, idx) => renderMarkdownLine(line, idx))}</div>
            )}
          </div>
        )}

        {activeTab === "semantic" && (
          <div className="max-w-4xl flex flex-col gap-4">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141414] border border-[#2e2e2e] focus-within:border-[#e58a08] transition-colors">
              <Search className="w-4 h-4 text-[#737373] shrink-0" />
              <input
                type="text"
                value={semanticQuery}
                onChange={(e) => setSemanticQuery(e.target.value)}
                placeholder="Buscar na memória semântica (ex: Guard, sessão, Redator)..."
                className="w-full bg-transparent text-[13px] text-[#f5f5f5] placeholder-[#737373] outline-none"
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {filteredSemantic.length === 0 ? (
                <div className="p-6 rounded-lg bg-[#141414] border border-[#242424] text-center text-xs text-[#737373]">
                  Nenhuma memória indexada encontrada para &ldquo;{semanticQuery}
                  &rdquo;.
                </div>
              ) : (
                filteredSemantic.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 rounded-lg bg-[#141414] border border-[#242424] hover:border-[#2e2e2e] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#221b12] text-[#e58a08] border border-[#e58a08]/25">
                          {entry.source}
                        </span>
                        <span className="text-[13px] font-semibold text-[#f5f5f5]">{entry.title}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] font-mono text-[#737373]">
                        <span>score {entry.score.toFixed(2)}</span>
                        <span>{entry.date}</span>
                      </div>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-[#a3a3a3]">{entry.excerpt}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "summaries" && (
          <div className="flex flex-col gap-3 max-w-5xl">
            {SUMMARY_ENTRIES.map((entry) => (
              <div
                key={entry.date}
                className="p-4 rounded-lg bg-[#141414] border border-[#242424]"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[14px] font-semibold text-[#f5f5f5]">{entry.date}</span>
                  <span className="text-xs text-[#737373]">
                    {entry.messageCount} {entry.messageCount === 1 ? "mensagem" : "mensagens"}
                  </span>
                </div>

                <p className="text-[12.5px] leading-relaxed text-[#a3a3a3]">{entry.summary}</p>

                {entry.decisions.length > 0 && (
                  <div className="mt-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-[#e58a08] uppercase mb-1.5">DECISÕES:</div>
                    <ul className="flex flex-col gap-1">
                      {entry.decisions.map((decision, idx) => (
                        <li
                          key={idx}
                          className="text-[12px] leading-relaxed text-[#a3a3a3]"
                        >
                          - {decision}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
