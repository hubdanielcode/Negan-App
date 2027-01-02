import { describe, expect, it } from "vitest";
import { hashNewPassword, verifyPasswordConstantTime } from "../application/password-service";
import {
  generateSecureHexToken,
  isSafeRelativeRedirect,
  validateNewPassword,
} from "../domain/password-policy";
import { loginCredentialsSchema } from "../presentation/validations/login-credentials-schema";
import { setPasswordSchema } from "../presentation/validations/set-password-schema";

describe("Auth policy and credentials hygiene (Regras 05 e 07)", () => {
  it("enforces 12 characters minimum and 72 UTF-8 bytes maximum without trimming", () => {
    expect(validateNewPassword("12345678901")).toEqual({
      valid: false,
      reason: "TOO_SHORT",
    });

    expect(validateNewPassword("123456789012")).toEqual({ valid: true });

    // 19 emojis de 4 bytes = 76 bytes UTF-8 (apesar de .length ser 38 em UTF-16).

    const over72Bytes = "🔑".repeat(19);
    expect(validateNewPassword(over72Bytes)).toEqual({
      valid: false,
      reason: "TOO_LONG_BYTES",
    });

    const exactly72Bytes = "a".repeat(72);
    expect(setPasswordSchema.safeParse({ password: exactly72Bytes }).success).toBe(true);
    expect(setPasswordSchema.safeParse({ password: "a".repeat(73) }).success).toBe(false);
  });

  it("does not enforce complexity rules on login input", () => {
    const legacy = loginCredentialsSchema.safeParse({
      email: "dev@exemplo.com",
      password: "short",
    });

    expect(legacy.success).toBe(true);
  });

  it("hashes and verifies passwords asynchronously with cost 12 and constant-time fallback", async () => {
    const hashed = await hashNewPassword("MinhaSenhaForte#2027");

    expect(hashed.ok).toBe(true);

    if (hashed.ok) {
      expect(hashed.value.startsWith("$2b$12$") || hashed.value.startsWith("$2a$12$")).toBe(true);
      expect(await verifyPasswordConstantTime("MinhaSenhaForte#2027", hashed.value)).toBe(true);
      expect(await verifyPasswordConstantTime("senha-errada", hashed.value)).toBe(false);
    }

    expect(await verifyPasswordConstantTime("qualquer", null)).toBe(false);
  });

  it("accepts only same-origin relative redirects and generates 32-byte hex tokens", () => {
    expect(isSafeRelativeRedirect("/")).toBe(true);
    expect(isSafeRelativeRedirect("/settings")).toBe(true);
    expect(isSafeRelativeRedirect("//evil.com")).toBe(false);
    expect(isSafeRelativeRedirect("https://evil.com")).toBe(false);
    expect(isSafeRelativeRedirect("\\evil")).toBe(false);

    const token = generateSecureHexToken(32);
    expect(token).toMatch(/^[0-9a-f]{64}$/);
  });
});
