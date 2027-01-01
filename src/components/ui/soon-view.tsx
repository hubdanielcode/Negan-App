"use client";

import type { SoonItem } from "@/types/ui";

/* - Tela de Recursos Futuros (Em Breve) - */

export function SoonView({ target, onBack }: { target: SoonItem; onBack: () => void }) {
  return (
    <section className="view-container">
      <div className="coming-soon">
        <span className="badge badge-amber">{target.phase}</span>

        <h2>{target.label}</h2>

        <p>
          <strong>Em breve.</strong> Esta área já faz parte da estrutura do Negan e será habilitada nas próximas fases após a conclusão do MVP.
        </p>

        <button
          className="button button-primary button-small"
          type="button"
          onClick={onBack}
        >
          Voltar para o Chat
        </button>
      </div>
    </section>
  );
}
