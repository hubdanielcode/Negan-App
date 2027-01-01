import { redactWithStats } from "../domain/redact";

export interface RedactedTextDTO {
  readonly plainText: string;
  readonly hadRedactions: boolean;
}

export function toRedactedPlainTextDTO(rawText: string): RedactedTextDTO {
  const result = redactWithStats(rawText);
  return {
    plainText: result.text,
    hadRedactions: result.redactionCount > 0,
  };
}
