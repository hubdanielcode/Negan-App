"use client";

import { useMemo, useState } from "react";
import { FileText, Search, Sparkles } from "lucide-react";

type SkillCategory = "security-quality" | "infra-ui";

interface SkillItem {
  id: string;
  name: string;
  path: string;
  category: SkillCategory;
  categoryLabel: string;
  description: string;
  artifacts: string[];
}

const SKILLS: SkillItem[] = [
  {
    id: "pre-commit-check",
    name: "pre-commit-check",
    path: ".agents/skills/pre-commit-check/SKILL.md",
    category: "security-quality",
    categoryLabel: "Segurança & Qualidade",
    description:
      "Executa a verificação determinística pré-commit do Negan: checagem de segredos/.env em stage, typecheck TypeScript, testes unitários no Vitest e limite de 500 linhas em src/.",
    artifacts: ["SKILL.md", "pre-commit-check.ps1"],
  },
  {
    id: "code-review",
    name: "code-review",
    path: ".agents/skills/code-review/SKILL.md",
    category: "security-quality",
    categoryLabel: "Segurança & Qualidade",
    description:
      "Aciona um subagente revisor independente (somente leitura) para auditar alterações de código contra as Regras 01–10 e o GEMINI.md antes de concluir ou commitar.",
    artifacts: ["SKILL.md"],
  },
  {
    id: "add-unit-test",
    name: "add-unit-test",
    path: ".agents/skills/add-unit-test/SKILL.md",
    category: "security-quality",
    categoryLabel: "Segurança & Qualidade",
    description:
      "Escreve testes unitários determinísticos para o Negan com Vitest cobrindo Guard, Redator, limites, custo, schemas Zod, helpers de hash/senha e correções de bugs.",
    artifacts: ["SKILL.md", "unit.test.ts.template"],
  },
  {
    id: "setup-auth",
    name: "setup-auth",
    path: ".agents/skills/setup-auth/SKILL.md",
    category: "security-quality",
    categoryLabel: "Segurança & Qualidade",
    description:
      "Implementa ou depura autenticação no app Next.js + Electron com Auth.js (JWT): Google OAuth via loopback + PKCE, email/senha com bcryptjs e validação de sessionVersion.",
    artifacts: ["SKILL.md"],
  },
  {
    id: "add-crud-feature",
    name: "add-crud-feature",
    path: ".agents/skills/add-crud-feature/SKILL.md",
    category: "infra-ui",
    categoryLabel: "Infra & UI",
    description:
      "Adiciona funcionalidades com persistência por usuário no Negan: modelo Prisma, lockdown RLS, Port/Adapter, schema Zod, Server Action, UI e testes no Vitest.",
    artifacts: [
      "SKILL.md",
      "entity-actions.ts.template",
      "entity-schema.ts.template",
      "verify.ps1",
    ],
  },
  {
    id: "nextjs-prisma7-setup",
    name: "nextjs-prisma7-setup",
    path: ".agents/skills/nextjs-prisma7-setup/SKILL.md",
    category: "infra-ui",
    categoryLabel: "Infra & UI",
    description:
      "Configura ou repara o Prisma 7 com adaptador pg (PostgreSQL no Supabase) no Next.js App Router, incluindo next.config.ts, prisma.config.ts e guia de troubleshooting.",
    artifacts: [
      "SKILL.md",
      "next.config.ts.template",
      "prisma.config.ts.template",
      "prisma.ts.template",
      "troubleshooting.md",
    ],
  },
  {
    id: "generate-changelog",
    name: "generate-changelog",
    path: ".agents/skills/generate-changelog/SKILL.md",
    category: "infra-ui",
    categoryLabel: "Infra & UI",
    description:
      "Registra automaticamente uma entrada concisa e estruturada em docs/CHANGELOG.md após implementar funcionalidades, corrigir bugs, refatorar ou alterar regras.",
    artifacts: ["SKILL.md", "entry.template.md"],
  },
  {
    id: "shadcn-select-with-icon",
    name: "shadcn-select-with-icon",
    path: ".agents/skills/shadcn-select-with-icon/SKILL.md",
    category: "infra-ui",
    categoryLabel: "Infra & UI",
    description:
      "Renderiza um ícone ao lado do valor selecionado dentro de um SelectTrigger do shadcn/ui sem que o ícone empilhe acima do texto.",
    artifacts: ["SKILL.md", "find-bad-select-triggers.ps1"],
  },
];

type TabKey = "all" | SkillCategory;

export function SkillsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  const tabs = useMemo(
    () => [
      { key: "all" as TabKey, label: "Todas", count: SKILLS.length },
      {
        key: "security-quality" as TabKey,
        label: "Segurança & Qualidade",
        count: SKILLS.filter((skill) => skill.category === "security-quality")
          .length,
      },
      {
        key: "infra-ui" as TabKey,
        label: "Infra & UI",
        count: SKILLS.filter((skill) => skill.category === "infra-ui").length,
      },
    ],
    []
  );

  const filteredSkills = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SKILLS.filter((skill) => {
      if (activeTab !== "all" && skill.category !== activeTab) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        skill.name.toLowerCase().includes(query) ||
        skill.description.toLowerCase().includes(query) ||
        skill.path.toLowerCase().includes(query) ||
        skill.artifacts.some((artifact) =>
          artifact.toLowerCase().includes(query)
        )
      );
    });
  }, [activeTab, searchQuery]);

  return (
    <div className="min-h-full bg-[#0d0d0d] px-8 py-6 text-[#f5f5f5]">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#f5f5f5]">
              Skills
            </h1>
            <p className="mt-0.5 text-sm text-[#737373]">
              Habilidades instaladas em .agents/skills/ do Negan
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="mt-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar por nome, descrição, caminho ou arquivo..."
              aria-label="Buscar por nome, descrição, caminho ou arquivo"
              className="w-full rounded-lg border border-[#242424] bg-[#141414] py-2.5 pl-10 pr-4 text-sm text-[#f5f5f5] placeholder:text-[#737373] outline-none transition-colors focus:border-[#3d3d3d]"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="mt-5 flex items-center gap-6 border-b border-[#242424]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#e58a08] text-[#f5f5f5]"
                    : "border-transparent text-[#737373] hover:text-[#a3a3a3]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs ${
                    isActive ? "text-[#e58a08]" : "text-[#737373]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2-column grid of skill cards */}
        {filteredSkills.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#242424] bg-[#141414] p-8 text-center">
            <p className="text-sm text-[#a3a3a3]">
              Nenhuma skill encontrada para os filtros atuais.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredSkills.map((skill) => (
              <article
                key={skill.id}
                className="flex flex-col justify-between gap-3.5 rounded-xl border border-[#242424] bg-[#141414] p-5 transition-colors hover:border-[#2e2e2e]"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#3d2a12]/60 bg-[#261b0e]">
                      <Sparkles className="h-5 w-5 text-[#e58a08]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-mono text-[15px] font-semibold leading-snug text-[#f5f5f5]">
                          {skill.name}
                        </h2>
                        <span className="rounded-md bg-[#d97706] px-2 py-0.5 text-[11px] font-semibold leading-tight text-white">
                          {skill.categoryLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-xs text-[#737373]">
                        {skill.path}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-[13px] leading-relaxed text-[#a3a3a3]">
                  {skill.description}
                </p>

                {/* Scripts & templates tags */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {skill.artifacts.map((artifact) => (
                    <span
                      key={`${skill.id}-${artifact}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#2a2a2a] bg-[#1c1c1c] px-2 py-0.5 font-mono text-[11px] text-[#a3a3a3]"
                    >
                      <FileText className="h-3 w-3 text-[#737373]" />
                      <span>{artifact}</span>
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
