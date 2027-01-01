# Regra 11 - Espaçamento e Comentários de Código

Antes de concluir qualquer tarefa que crie ou altere código em `src/`, verifique a legibilidade, o espaçamento entre blocos e o estilo de comentários abaixo.

## Quando Esta Regra Se Aplica

Sempre ativa para qualquer arquivo `.ts`, `.tsx`, `.js`, `.jsx` ou `.css` em `src/`.

## Padrão Obrigatório

### 1. Código Espaçado (Sem Blocos Grudados)

- Separe blocos lógicos distintos com uma linha em branco (imports, tipos, constantes, funções, retornos, blocos condicionais e laços).
- Em JSX/TSX, dê uma linha em branco entre blocos internos que abrem e fecham seções visuais (nunca empilhe tags de bloco sem respiro quando houver múltiplos filhos ou fechamentos).
- Em CSS, separe seletores e seções com uma linha em branco.
- Respeite sempre a **Regra 02 (máximo de 500 linhas em `src/`)**: se o espaçamento fizer um arquivo se aproximar de 500 linhas, extraia subcomponentes ou parciais CSS reais.

### 2. Padrão de Comentários

- **Separador de seção:** use um hífen só de cada lado: `/* - Nome da Seção - */` (nunca `/* - - ... - - */`).
- **Espaçamento ao redor de comentários:** deixe sempre uma linha em branco **antes e depois** de qualquer comentário (`/* - ... - */` ou `// ...`), exceto na primeira ou última linha do arquivo.
- **Comentário explicativo (`//`):** explique **o porquê** (decisão arquitetural, restrição de segurança, motivo de negócio não óbvio), nunca repita **o quê** o código ou o nome da função já diz claramente.
- Não use blocos `/** ... */` ou `/*\n * ...\n */`.

### 3. Proibido Abreviações

- É **terminantemente proibido** usar abreviações em qualquer parte do código (variáveis, parâmetros, funções, tipos, interfaces, propriedades, arquivos ou comentários) — por exemplo: use `error` em vez de `err`, `message` em vez de `msg`, `configuration` em vez de `cfg`, `previous` em vez de `prev`, `index` em vez de `idx`, `event` em vez de `e`, `value` em vez de `val`, `execution` em vez de `exec`, `button` em vez de `btn`, `directory` em vez de `dir`, `temporary` em vez de `tmp`.
- Exceções válidas apenas para siglas consolidadas de domínio/protocolo exigidas pela tecnologia ou especificação (`URL`, `JWT`, `ACP`, `TLS`, `CSS`, `JSX`, `SQL`, `RLS`, `PKCE`, `UUID`, `USD`, `UTF-8`, `ID`).

## Auditoria Obrigatória

1. Confirme que não há blocos ou tags JSX empilhados sem espaço onde o respiro melhora a leitura.
2. Confirme que seções usam `/* - ... - */` (um hífen só) e que comentários `//` explicam o porquê, sem redundância.
3. Confirme que não há abreviações em identificadores, parâmetros, arquivos ou comentários.
4. Confirme que nenhum arquivo em `src/` ultrapassou 500 linhas (`Regra 02`).
