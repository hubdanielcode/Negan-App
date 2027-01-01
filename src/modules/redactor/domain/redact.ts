/* - Regras de Redação - */

const REDACTED_MARKER = "[REDACTED]";

interface RedactionRule {
  readonly name: string;
  readonly pattern: RegExp;
  readonly replace: (match: string, ...groups: string[]) => string;
}

const REDACTION_RULES: readonly RedactionRule[] = [
  {
    name: "private-key-block",
    pattern:
      /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
    replace: () => `-----BEGIN PRIVATE KEY-----\n${REDACTED_MARKER}\n-----END PRIVATE KEY-----`,
  },

  {
    name: "connection-url",
    pattern: /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s"'`<>]+/gi,
    replace: (_match, scheme: string) => `${scheme}://${REDACTED_MARKER}`,
  },

  {
    name: "authorization-header",
    pattern: /\b(Bearer|Basic)\s+[A-Za-z0-9\-._~+/]+=*/gi,
    replace: (_match, scheme: string) => `${scheme} ${REDACTED_MARKER}`,
  },

  {
    name: "jwt-token",
    pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
    replace: () => REDACTED_MARKER,
  },

  {
    name: "provider-key-prefix",
    pattern:
      /\b(?:sk_live|sk_test|pk_live|pk_test|whsec|ghp|gho|ghu|ghs|github_pat|xoxb|xoxp|xoxa|AKIA|ASIA)_[A-Za-z0-9_-]{8,}|\bAIza[0-9A-Za-z_-]{20,}|\bsk-[A-Za-z0-9_-]{16,}\b/g,
    replace: () => REDACTED_MARKER,
  },

  {
    name: "sensitive-env-assignment",
    pattern:
      /\b([A-Z0-9_]*(?:SECRET|PASSWORD|PASSWD|TOKEN|API_KEY|PRIVATE_KEY|DATABASE_URL|DIRECT_URL|AUTH_SECRET))\b(\s*[:=]\s*)(?:"([^"\r\n]+)"|'([^'\r\n]+)'|([^\s\r\n"'`]+))/gi,
    replace: (_match, key: string, separator: string) =>
      `${key}${separator}${REDACTED_MARKER}`,
  },
];

/* - Resultado da Redação - */

export interface RedactResult {
  readonly text: string;
  readonly redactionCount: number;
}

// Mascara segredos reconhecíveis de saídas do agente antes de gravar, logar ou exibir (RF14, RN05).

export function redactWithStats(input: string): RedactResult {
  if (typeof input !== "string" || input.length === 0) {
    return { text: "", redactionCount: 0 };
  }

  let current = input;
  let redactionCount = 0;

  for (const rule of REDACTION_RULES) {
    const regularExpression = new RegExp(rule.pattern.source, rule.pattern.flags);

    current = current.replace(regularExpression, (...matchArguments) => {
      redactionCount += 1;
      const match = matchArguments[0] as string;
      const groups = matchArguments.slice(1, -2) as string[];

      return rule.replace(match, ...groups);
    });
  }

  return { text: current, redactionCount };
}

// Atalho para obter apenas o texto já redigido.

export function redactText(input: string): string {
  return redactWithStats(input).text;
}
