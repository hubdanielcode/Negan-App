"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Flame,
  HardDrive,
  Hexagon,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Terminal,
} from "lucide-react";

export interface ModelOption {
  id: string;
  name: string;
  contextWindow: string;
  shortcut?: string;
}

export interface ProviderGroup {
  id: string;
  name: string;
  offline?: boolean;
  models: ModelOption[];
}

export const PROVIDER_MODELS: ProviderGroup[] = [
  {
    id: "agy",
    name: "Antigravity (agy)",
    models: [
      { id: "agy-hydrogen-medium", name: "agy · Gemini Hydrogen (Medium)", contextWindow: "1M", shortcut: "1" },
      { id: "agy-hydrogen-high", name: "agy · Gemini Hydrogen (High)", contextWindow: "1M", shortcut: "2" },
      { id: "agy-neon-high", name: "agy · Gemini Neon (High)", contextWindow: "1M", shortcut: "3" },
      { id: "agy-carbon-medium", name: "agy · Gemini Carbon (Medium)", contextWindow: "1M", shortcut: "4" },
      { id: "agy-helium-medium", name: "agy · Gemini Helium (Medium)", contextWindow: "1M", shortcut: "5" },
      { id: "agy-orchestrator-neon", name: "agy · Orchestrator (Neon)", contextWindow: "1M", shortcut: "6" },
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    models: [
      { id: "gemini-2.5-pro", name: "gemini-2.5-pro", contextWindow: "1M", shortcut: "1" },
      { id: "gemini-2.5-flash", name: "gemini-2.5-flash", contextWindow: "1M", shortcut: "2" },
    ],
  },
  {
    id: "openai",
    name: "OpenAI / Codex",
    offline: true,
    models: [],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    offline: true,
    models: [],
  },
  {
    id: "ollama",
    name: "Local (Ollama)",
    offline: true,
    models: [],
  },
];

function ProviderIcon({
  providerId,
  active,
}: {
  providerId: string;
  active?: boolean;
}) {
  const colorClass = active ? "text-[#e58a08]" : "text-[#737373]";
  const sizeClass = "w-3.5 h-3.5 shrink-0";

  switch (providerId) {
    case "agy":
      return <Flame className={`${sizeClass} ${active ? "text-[#e58a08]" : "text-[#d97706]"}`} />;
    case "gemini":
      return <Sparkles className={`${sizeClass} ${colorClass}`} />;
    case "openai":
      return <Terminal className={`${sizeClass} ${colorClass}`} />;
    case "anthropic":
      return <Hexagon className={`${sizeClass} ${colorClass}`} />;
    case "ollama":
      return <HardDrive className={`${sizeClass} ${colorClass}`} />;
    default:
      return <Flame className={`${sizeClass} ${colorClass}`} />;
  }
}

export interface ModelSelectorPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  selectedModelId: string;
  onSelectModel: (model: ModelOption, provider: ProviderGroup) => void;
  favorites?: string[];
  onToggleFavorite?: (modelId: string) => void;
  className?: string;
}

export function ModelSelectorPopover({
  isOpen,
  onClose,
  selectedModelId,
  onSelectModel,
  favorites,
  onToggleFavorite,
  className = "",
}: ModelSelectorPopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeProviderId, setActiveProviderId] = useState<string>(() => {
    const found = PROVIDER_MODELS.find((p) =>
      p.models.some((m) => m.id === selectedModelId)
    );
    return found?.id ?? "agy";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [localFavorites, setLocalFavorites] = useState<string[]>([]);

  const effectiveFavorites = favorites ?? localFavorites;

  const activeProvider = useMemo(
    () =>
      PROVIDER_MODELS.find((p) => p.id === activeProviderId) ??
      PROVIDER_MODELS[0],
    [activeProviderId]
  );

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeProvider.models;
    return activeProvider.models.filter((m) =>
      m.name.toLowerCase().includes(q)
    );
  }, [activeProvider, searchQuery]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (
        document.activeElement?.tagName !== "INPUT" &&
        e.key >= "1" &&
        e.key <= "7"
      ) {
        const match = filteredModels.find((m) => m.shortcut === e.key);
        if (match) {
          onSelectModel(match, activeProvider);
          onClose();
        }
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, filteredModels, activeProvider, onSelectModel]);

  if (!isOpen) return null;

  const handleToggleFav = (modelId: string) => {
    if (onToggleFavorite) {
      onToggleFavorite(modelId);
      return;
    }
    setLocalFavorites((prev) =>
      prev.includes(modelId)
        ? prev.filter((id) => id !== modelId)
        : [...prev, modelId]
    );
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label="Selecionar provedor e modelo"
      className={`absolute bottom-full mb-2 z-50 flex w-[440px] max-w-[calc(100vw-2rem)] bg-[#141414] border border-[#2e2e2e] rounded-xl shadow-2xl overflow-hidden ${className}`}
    >
      {/* Coluna esquerda: Provedores */}
      <div className="w-[160px] shrink-0 border-r border-[#242424] py-2 px-1.5 flex flex-col gap-0.5 bg-[#121212]">
        {PROVIDER_MODELS.map((provider) => {
          const isActive = provider.id === activeProvider.id;
          return (
            <button
              key={provider.id}
              type="button"
              onClick={() => {
                setActiveProviderId(provider.id);
                setSearchQuery("");
              }}
              className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-md text-left text-[12px] transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#222222] text-[#f5f5f5] font-medium"
                  : "text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-[#e5e5e5]"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <ProviderIcon providerId={provider.id} active={isActive} />
                <span className="truncate">{provider.name}</span>
              </span>
              {provider.offline && (
                <span className="px-1.5 py-0.5 rounded text-[9.5px] font-semibold leading-none bg-[#eab308]/15 text-[#eab308] border border-[#eab308]/30 shrink-0">
                  off
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Coluna direita: Busca + Lista de modelos */}
      <div className="w-[280px] flex-1 flex flex-col min-w-0 bg-[#141414]">
        <div className="p-2 border-b border-[#242424]">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#2e2e2e] focus-within:border-[#e58a08] transition-colors">
            <Search className="w-3.5 h-3.5 text-[#737373] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar modelos"
              className="w-full bg-transparent text-[12px] text-[#f5f5f5] placeholder-[#737373] outline-none"
            />
            <button
              type="button"
              onClick={handleRefresh}
              title="Atualizar modelos"
              className="text-[#737373] hover:text-[#f5f5f5] transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#e58a08]" : ""}`}
              />
            </button>
          </div>
        </div>

        <div className="max-h-[310px] overflow-y-auto p-1.5 flex flex-col gap-0.5">
          {filteredModels.length === 0 ? (
            <div className="py-8 px-3 text-center text-xs text-[#737373]">
              {activeProvider.offline
                ? "Disponível na Fase 2."
                : "Nenhum modelo encontrado."}
            </div>
          ) : (
            filteredModels.map((model) => {
              const isSelected = model.id === selectedModelId;
              const isFav = effectiveFavorites.includes(model.id);
              return (
                <div
                  key={model.id}
                  onClick={() => {
                    onSelectModel(model, activeProvider);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectModel(model, activeProvider);
                      onClose();
                    }
                  }}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#1f1f1f] text-[#f5f5f5]"
                      : "text-[#d4d4d4] hover:bg-[#1a1a1a]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ProviderIcon
                      providerId={activeProvider.id}
                      active={isSelected}
                    />
                    <span className="text-[12.5px] font-medium truncate">
                      {model.name}
                    </span>
                    <span className="text-[11px] text-[#737373] font-mono shrink-0">
                      {model.contextWindow}
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#e58a08] shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {model.shortcut && (
                      <span className="w-4 h-4 rounded bg-[#1f1f1f] border border-[#2e2e2e] text-[10px] font-mono text-[#737373] flex items-center justify-center">
                        {model.shortcut}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFav(model.id);
                      }}
                      title={
                        isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"
                      }
                      className="p-0.5 text-[#525252] hover:text-[#e58a08] transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          isFav
                            ? "fill-[#e58a08] text-[#e58a08]"
                            : "text-[#525252]"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
