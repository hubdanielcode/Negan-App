import { describe, expect, it } from "vitest";
import { parseAcpOutputLine } from "@/modules/execution/domain/acp-event-parser";

describe("ACP output parser with Redator", () => {
  it("redacts secrets in message and tool_call events", () => {
    const messageEvent = parseAcpOutputLine(
      JSON.stringify({
        type: "message",
        text: "Use token Bearer super-secret-jwt-token-1234567890",
      }),
    );

    expect(messageEvent?.type).toBe("message");

    if (messageEvent?.type === "message") {
      expect(messageEvent.text).not.toContain("super-secret-jwt-token-1234567890");
    }

    const toolEvent = parseAcpOutputLine(
      JSON.stringify({
        type: "tool_call",
        name: "read_file",
        summary: "OPENAI_API_KEY=sk-proj-1234567890abcdefghij",
      }),
    );

    expect(toolEvent?.type).toBe("tool_call");

    if (toolEvent?.type === "tool_call") {
      expect(toolEvent.summary).not.toContain("sk-proj-1234567890abcdefghij");
    }
  });

  it("extracts token usage and completed stopReason", () => {
    const completedEvent = parseAcpOutputLine(
      JSON.stringify({
        type: "completed",
        stopReason: "end_turn",
        usage: {
          inputTokens: 1200,
          outputTokens: 350,
        },
      }),
    );

    expect(completedEvent).toEqual({
      type: "completed",
      stopReason: "end_turn",
      usage: {
        inputTokens: 1200,
        outputTokens: 350,
        totalTokens: 1550,
      },
    });
  });

  it("returns null for malformed JSON or invalid schemas", () => {
    expect(parseAcpOutputLine("not json")).toBeNull();
    expect(parseAcpOutputLine(JSON.stringify({ type: "unknown" }))).toBeNull();
  });
});
