import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { getSafeEditorStatus } from "../application/editor-service";
import {
  buildEditorUrl,
  generateEditorSessionToken,
  isAllowedEditorUrl,
} from "../domain/editor-security";
import { createUnavailableEditorAdapter } from "../infrastructure/adapters/unavailable-editor-adapter";
import { editorBoundsSchema } from "../presentation/validations/editor-bounds-schema";

describe("Editor Host security and resilience (ADR-002, Regra 01, Regra 06)", () => {
  it("generates 32-byte hex session tokens and builds loopback URLs", () => {
    const token = generateEditorSessionToken();

    expect(token).toMatch(/^[0-9a-f]{64}$/);

    const url = buildEditorUrl(45123, token, "C:/Projetos/Negan");
    const parsed = new URL(url);

    expect(parsed.hostname).toBe("127.0.0.1");
    expect(parsed.port).toBe("45123");
    expect(parsed.searchParams.get("tkn")).toBe(token);
    expect(parsed.searchParams.get("folder")).toBe("C:/Projetos/Negan");
  });

  it("allows only the exact 127.0.0.1 origin of the Editor Host", () => {
    const expectedOrigin = "http://127.0.0.1:45123";

    expect(isAllowedEditorUrl("http://127.0.0.1:45123/?tkn=abc", expectedOrigin)).toBe(true);
    expect(isAllowedEditorUrl("http://localhost:45123/?tkn=abc", expectedOrigin)).toBe(false);
    expect(isAllowedEditorUrl("http://127.0.0.1:9999/?tkn=abc", expectedOrigin)).toBe(false);
    expect(isAllowedEditorUrl("https://evil.com", expectedOrigin)).toBe(false);
    expect(isAllowedEditorUrl("not-a-url", expectedOrigin)).toBe(false);
  });

  it("validates WebContentsView bounds with Zod", () => {
    expect(editorBoundsSchema.safeParse({ x: 244, y: 48, width: 800, height: 600 }).success).toBe(true);
    expect(editorBoundsSchema.safeParse({ x: -1, y: 48, width: 800, height: 600 }).success).toBe(false);
    expect(editorBoundsSchema.safeParse({ x: 0, y: 0, width: 0, height: 600 }).success).toBe(false);
  });

  it("fails gracefully when EditorPort throws or is unavailable", async () => {
    const unavailable = createUnavailableEditorAdapter();
    const status = await getSafeEditorStatus(unavailable);

    expect(status).toEqual({ available: false });

    const openResult = await unavailable.openFile("src/app/page.tsx");
    expect(openResult.ok).toBe(false);

    if (!openResult.ok) {
      expect(openResult.error.code).toBe("EDITOR_UNAVAILABLE");
    }

    const throwingPort = {
      ...unavailable,
      async getStatus() {
        throw new Error("Editor Host crashed");
      },
    };

    expect(await getSafeEditorStatus(throwingPort)).toEqual({ available: false });
  });
});
