import { z } from "zod";
import { redactText } from "@/modules/redactor";
import type { ProviderEvent, TokenUsage } from "@/shared/ports/provider-port";

/* - Schemas Zod do Protocolo ACP (Saída Não Confiável do Agente) - */

const acpUsageSchema = z.object({
  inputTokens: z.number().int().nonnegative().default(0),
  outputTokens: z.number().int().nonnegative().default(0),
  cachedReadTokens: z.number().int().nonnegative().optional(),
  cachedWriteTokens: z.number().int().nonnegative().optional(),
  thoughtTokens: z.number().int().nonnegative().optional(),
  totalTokens: z.number().int().nonnegative().optional(),
});

const acpMessageEventSchema = z.object({
  type: z.literal("message"),
  text: z.string(),
});

const acpToolCallEventSchema = z.object({
  type: z.literal("tool_call"),
  name: z.string().min(1).max(120),
  summary: z.string().max(1000).default(""),
});

const acpUsageEventSchema = z.object({
  type: z.literal("usage"),
  usage: acpUsageSchema,
});

const acpCompletedEventSchema = z.object({
  type: z.literal("completed"),
  stopReason: z.string().min(1).max(80).default("end_turn"),
  usage: acpUsageSchema.optional(),
});

const acpRawEventSchema = z.discriminatedUnion("type", [
  acpMessageEventSchema,
  acpToolCallEventSchema,
  acpUsageEventSchema,
  acpCompletedEventSchema,
]);

function normalizeTokenUsage(raw: z.infer<typeof acpUsageSchema>): TokenUsage {
  const totalTokens = raw.totalTokens ?? raw.inputTokens + raw.outputTokens;

  return {
    inputTokens: raw.inputTokens,
    outputTokens: raw.outputTokens,
    ...(raw.cachedReadTokens !== undefined ? { cachedReadTokens: raw.cachedReadTokens } : {}),
    ...(raw.cachedWriteTokens !== undefined ? { cachedWriteTokens: raw.cachedWriteTokens } : {}),
    ...(raw.thoughtTokens !== undefined ? { thoughtTokens: raw.thoughtTokens } : {}),
    totalTokens,
  };
}

/* - Parser Seguro com Redator Obrigatório - */

export function parseAcpOutputLine(rawLine: string): ProviderEvent | null {
  const trimmed = rawLine.trim();

  if (!trimmed.startsWith("{")) {
    return null;
  }

  let decoded: unknown;

  try {
    decoded = JSON.parse(trimmed);
  } catch {
    return null;
  }

  const parsed = acpRawEventSchema.safeParse(decoded);

  if (!parsed.success) {
    return null;
  }

  const event = parsed.data;

  switch (event.type) {
    case "message":
      return {
        type: "message",
        text: redactText(event.text),
      };

    case "tool_call":
      return {
        type: "tool_call",
        name: redactText(event.name),
        summary: redactText(event.summary),
      };

    case "usage":
      return {
        type: "usage",
        usage: normalizeTokenUsage(event.usage),
      };

    case "completed":
      return {
        type: "completed",
        stopReason: event.stopReason,
        ...(event.usage ? { usage: normalizeTokenUsage(event.usage) } : {}),
      };
  }
}
