# ADR-002: VS Code embutido via openvscode-server em aba própria

- **Estado:** Aceita, com ressalva
- **Data:** 18/12/2026

## Contexto

Os requisitos RF01 a RF03 e RF17 exigem navegação de arquivos, edição, terminal integrado e execução de extensões compatíveis com Open VSX sem reimplementar um editor completo.

## Decisão

Embutir o `openvscode-server` rodando localmente em `127.0.0.1` (porta aleatória) exibido dentro de uma `WebContentsView` na aba própria **Código**, em vez de usar Monaco puro, manter um fork do Code - OSS ou depender do VS Code desktop externo.

## Consequências

- **Positivas:** reuso integral do editor, terminal e extensões do ecossistema Open VSX; mantém o ciclo de tarefa e aprovação de diff independente do editor.
- **Negativas:** reversão difícil; depende de validação do caminho e da cópia de tema/fonte no Windows (PoC 3) e roda sob o mesmo usuário do sistema operacional do processo principal.
