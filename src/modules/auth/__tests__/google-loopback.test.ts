import { describe, expect, it } from "vitest";
import {
  consumeGoogleLoopbackHandoff,
  createGoogleLoopbackHandoff,
} from "@/modules/auth/domain/google-loopback-handoff";

describe("Google OAuth loopback handoff token (Regra 07)", () => {
  it("consumes a valid handoff token once and rejects reuse", async () => {
    const now = 1_700_000_000_000;
    const token = await createGoogleLoopbackHandoff("user-123", now);

    const firstUse = await consumeGoogleLoopbackHandoff(token, now + 1_000);
    const secondUse = await consumeGoogleLoopbackHandoff(token, now + 2_000);

    expect(firstUse).toBe("user-123");
    expect(secondUse).toBeNull();
  });

  it("rejects expired handoff tokens", async () => {
    const now = 1_700_000_000_000;
    const token = await createGoogleLoopbackHandoff("user-456", now);

    const expiredUse = await consumeGoogleLoopbackHandoff(token, now + 31_000);

    expect(expiredUse).toBeNull();
  });

  it("rejects unknown or empty tokens", async () => {
    expect(await consumeGoogleLoopbackHandoff("")).toBeNull();
    expect(await consumeGoogleLoopbackHandoff("invalid-token")).toBeNull();
  });
});
