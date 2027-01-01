import { redactWithStats, type RedactResult } from "../domain/redact";

/* - Caso de Uso de Redação - */

// Sanitiza saídas não confiáveis do agente antes de persistir, logar ou exibir (RF14, RN05).

export function redactAgentOutput(rawText: string): RedactResult {
  return redactWithStats(rawText);
}
