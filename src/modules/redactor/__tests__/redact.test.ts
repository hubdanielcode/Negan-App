import { describe, expect, it } from "vitest";
import { redactText, redactWithStats } from "../domain/redact";

describe("Redator (RF14, RN05)", () => {
  it("masks database connection URLs without leaking credentials", () => {
    const input =
      "Conectando em postgresql://postgres:supersecret123@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true";
    const result = redactWithStats(input);

    expect(result.redactionCount).toBe(1);
    expect(result.text).toBe("Conectando em postgresql://[REDACTED]");
    expect(result.text).not.toContain("supersecret123");
  });

  it("masks provider API keys, Bearer tokens, and JWTs", () => {
    const fakeStripe = "sk_test_51AbCdEfGhIjKlMnOpQrStUvWx";
    const fakeGoogle = "AIzaSyDummyKeyForUnitTestsOnly1234567";
    const fakeJwt =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
    const input = `Auth: Bearer my-secret-token-999 | ${fakeStripe} | ${fakeGoogle} | ${fakeJwt}`;

    const result = redactWithStats(input);

    expect(result.redactionCount).toBe(4);
    expect(result.text).toBe(
      "Auth: Bearer [REDACTED] | [REDACTED] | [REDACTED] | [REDACTED]",
    );
  });

  it("masks private key PEM blocks across multiple lines", () => {
    const input = [
      "Chave encontrada:",
      "-----BEGIN RSA PRIVATE KEY-----",
      "MIIEpAIBAAKCAQEA0Z3VS5JJcds3xfn/ygWyF8PbnGy0AHB7",
      "-----END RSA PRIVATE KEY-----",
      "Fim.",
    ].join("\n");

    const redacted = redactText(input);

    expect(redacted).toContain("[REDACTED]");
    expect(redacted).not.toContain("MIIEpAIBAAKCAQEA0Z3VS5JJcds3xfn");
    expect(redacted).toContain("Fim.");
  });

  it("masks sensitive environment assignments with quotes or without quotes", () => {
    const input = [
      'DATABASE_URL="postgres://user:pass@host:5432/db"',
      "AUTH_SECRET=my-very-secret-auth-key",
      "GOOGLE_CLIENT_SECRET='client-secret-value'",
    ].join("\n");

    const redacted = redactText(input);

    expect(redacted).not.toContain("pass");
    expect(redacted).not.toContain("my-very-secret-auth-key");
    expect(redacted).not.toContain("client-secret-value");
    expect(redacted).toContain("DATABASE_URL=[REDACTED]");
    expect(redacted).toContain("AUTH_SECRET=[REDACTED]");
    expect(redacted).toContain("GOOGLE_CLIENT_SECRET=[REDACTED]");
  });

  it("preserves normal code and plain text unchanged", () => {
    const input = "Criei o arquivo src/modules/execution/domain/limits.ts e todos os 12 testes passaram.";
    const result = redactWithStats(input);

    expect(result.redactionCount).toBe(0);
    expect(result.text).toBe(input);
  });

  it("handles empty input safely", () => {
    expect(redactText("")).toBe("");
  });
});
