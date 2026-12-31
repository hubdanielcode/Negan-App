# ADR-004: Guard como ponto único com falha fechada

- **Estado:** Aceita
- **Data:** 18/12/2026

## Contexto

O agente pode propor alterações em qualquer arquivo da cópia de trabalho, inclusive links simbólicos, caminhos fora do projeto ou arquivos de alto risco (`.vscode/`, scripts do `package.json`, hooks do Git, CI).

## Decisão

Centralizar no módulo **Guard** toda e qualquer escrita ou efeito no projeto real, operando em modo de **falha fechada** (qualquer erro, exceção ou dúvida resulta em negação registrada), em vez de espalhar verificações pelos adaptadores.

## Consequências

- **Positivas:** superfície de segurança única e auditável; garante que nada entra no projeto real sem aprovação explícita do desenvolvedor.
- **Negativas:** exige cobertura de testes unitários rigorosa no Guard e tratamento claro de conflitos quando arquivos forem alterados externamente.
