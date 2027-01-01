---
name: shadcn-select-with-icon
description: Renderiza um ícone ao lado do valor selecionado dentro de um Select (SelectTrigger) do shadcn/ui sem que o ícone empilhe acima do texto. Use ao adicionar ou corrigir um Select com ícone à esquerda, ou quando o ícone e o valor aparecerem em linhas separadas dentro do SelectTrigger.
---

# Select do shadcn/ui com ícone

## Por que quebra

O `SelectTrigger` (`src/components/ui/select.tsx`) normalmente aplica `[&>span]:line-clamp-1`, o que define `display: -webkit-box; -webkit-box-orient: vertical` em todo **`<span>` filho direto**. Colocar um ícone e `<SelectValue />` dentro desse `span` empilha os dois verticalmente.

## Passos

1. Envolva o ícone e `<SelectValue />` em uma `<div>`, nunca em um `<span>`:
   ```tsx
   <SelectTrigger className="tabular-nums">
     <div className="flex min-w-0 items-center gap-2">
       <Clock className="h-4 w-4 shrink-0" />
       <SelectValue placeholder="Selecione" />
     </div>
   </SelectTrigger>
   ```
2. Mantenha `shrink-0` no ícone e `min-w-0` no wrapper para que textos longos truncuem em vez de vazar.
3. Não edite `src/components/ui/select.tsx` para contornar isso; ajuste o ponto de uso.

## Verificação

Se `src/components/ui/select.tsx` estiver em uso, execute [find-bad-select-triggers.ps1](./scripts/find-bad-select-triggers.ps1) na raiz do projeto. Saída esperada: nenhuma ocorrência.

## Proibido

- Não envolva o ícone e o valor em `<span>`.
- Não posicione o ícone fora do `SelectTrigger` com `position: absolute` (isso quebra o anel de foco e a área clicável).
