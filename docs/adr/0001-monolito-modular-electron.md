# ADR-001: Monolito modular em Electron

- **Estado:** Aceita
- **Data:** 18/12/2026

## Contexto

O Negan é uma plataforma pessoal de engenharia de software para um único desenvolvedor no Windows, que precisa embutir o editor VS Code, gerenciar contêineres Docker, acessar o cofre do sistema operacional e exibir uma interface própria com chat, revisão de diff e métricas.

## Decisão

Adotar um monolito modular em Electron com separação por portas e adaptadores (`src/core`, `src/ports`, `src/adapters`, `src/guard`, `src/redactor`, `src/ui`), evitando microsserviços, separação em web + backend remoto ou implementação como simples extensão do VS Code.

## Consequências

- **Positivas:** menos partes móveis, distribuição e execução local simples, acesso direto às APIs do sistema operacional (Credential Manager, sistema de arquivos, Docker).
- **Negativas:** reversão difícil caso seja necessário migrar para arquitetura distribuída no futuro; exige isolamento rigoroso entre processo principal, Renderer e Editor Host.
