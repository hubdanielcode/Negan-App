import { redactWithStats, type RedactResult } from "../domain/redact";

/**
 * Sanitizes untrusted agent text before persisting, logging, or rendering (RF14, RN05).
 */
export function redactAgentOutput(rawText: string): RedactResult {
  return redactWithStats(rawText);
}
