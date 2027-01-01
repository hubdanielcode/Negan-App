import { describe, expect, it } from "vitest";
import type { FileEntryInfo } from "@/shared/ports";
import {
  filterWorkspaceCopyEntries,
  isHighRiskDiffPath,
  validateRelativePath,
} from "../domain/path-policy";

describe("Guard path-policy (RF20, RN02, RN07)", () => {
  it("rejects empty paths, null bytes, absolute paths, traversal, and .git", () => {
    expect(validateRelativePath("").valid).toBe(false);
    expect(validateRelativePath("src\0/a.ts").valid).toBe(false);
    expect(validateRelativePath("/etc/passwd").valid).toBe(false);
    expect(validateRelativePath("C:\\Windows\\System32").valid).toBe(false);
    expect(validateRelativePath("../outside.ts").valid).toBe(false);
    expect(validateRelativePath("src/../../outside.ts").valid).toBe(false);
    expect(validateRelativePath(".git/config").valid).toBe(false);

    const valid = validateRelativePath("src\\modules\\execution\\domain\\limits.ts");
    expect(valid).toEqual({
      valid: true,
      normalizedPath: "src/modules/execution/domain/limits.ts",
    });
  });

  it("excludes sensitive files by default unless explicitly granted via pathGrants (RF20)", () => {
    const entries: FileEntryInfo[] = [
      { relativePath: "src/app/page.tsx", isSymlink: false, isDirectory: false, sizeBytes: 100 },
      { relativePath: ".env", isSymlink: false, isDirectory: false, sizeBytes: 50 },
      { relativePath: ".env.local", isSymlink: false, isDirectory: false, sizeBytes: 50 },
      { relativePath: ".env.example", isSymlink: false, isDirectory: false, sizeBytes: 50 },
      { relativePath: "certs/server.pem", isSymlink: false, isDirectory: false, sizeBytes: 200 },
      { relativePath: "node_modules/zod/index.js", isSymlink: false, isDirectory: false, sizeBytes: 300 },
    ];

    const withoutGrants = filterWorkspaceCopyEntries({ entries });
    expect(withoutGrants.allowedPaths).toEqual(["src/app/page.tsx", ".env.example"]);
    expect(withoutGrants.excludedSensitive).toEqual([".env", ".env.local", "certs/server.pem"]);

    const withGrant = filterWorkspaceCopyEntries({
      entries,
      pathGrants: [".env.local"],
    });
    expect(withGrant.allowedPaths).toContain(".env.local");
    expect(withGrant.excludedSensitive).toEqual([".env", "certs/server.pem"]);
  });

  it("never allows symlinks or traversal even if listed in pathGrants (RN02)", () => {
    const entries: FileEntryInfo[] = [
      { relativePath: "link-to-secret", isSymlink: true, isDirectory: false, sizeBytes: 10 },
      { relativePath: "../escape.ts", isSymlink: false, isDirectory: false, sizeBytes: 10 },
    ];

    const result = filterWorkspaceCopyEntries({
      entries,
      pathGrants: ["link-to-secret", "../escape.ts"],
    });

    expect(result.allowedPaths).toEqual([]);
    expect(result.rejectedUnsafe).toEqual(["link-to-secret", "../escape.ts"]);
  });

  it("flags high-risk diff paths and executable permission changes", () => {
    expect(isHighRiskDiffPath(".github/workflows/ci.yml")).toBe(true);
    expect(isHighRiskDiffPath(".vscode/settings.json")).toBe(true);
    expect(isHighRiskDiffPath("package.json")).toBe(true);
    expect(isHighRiskDiffPath("Dockerfile")).toBe(true);
    expect(isHighRiskDiffPath("src/index.ts", true)).toBe(true);
    expect(isHighRiskDiffPath("src/modules/execution/domain/cost.ts", false)).toBe(false);
  });
});
