import { describe, expect, it } from "vitest";
import { buildVaultTargetName } from "@/modules/vault/domain/vault-key-policy";

describe("Vault key policy", () => {
  it("prefixes valid keys with Negan:", () => {
    expect(buildVaultTargetName("agy.session")).toBe("Negan:agy.session");
    expect(buildVaultTargetName("db:runtime")).toBe("Negan:db:runtime");
  });

  it("rejects empty keys or keys with unsafe characters", () => {
    expect(buildVaultTargetName("")).toBeNull();
    expect(buildVaultTargetName("bad key")).toBeNull();
    expect(buildVaultTargetName("bad/key")).toBeNull();
  });
});
