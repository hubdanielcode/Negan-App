import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { filterWorkspaceCopyEntries } from "@/modules/guard/domain/path-policy";
import { NodeFileAdapter } from "@/modules/guard/infrastructure/adapters/node-file-adapter";

vi.mock("server-only", () => ({}));

const tempDirectories: string[] = [];

async function createTempDirectory(prefix: string): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirectories.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(
    tempDirectories.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })),
  );
});

describe("NodeFileAdapter (FilePort)", () => {
  const fileAdapter = new NodeFileAdapter();

  it("lists files, excludes .env via Guard policy, and copies only allowed files", async () => {
    const sourceRoot = await createTempDirectory("negan-src-");
    const targetRoot = await createTempDirectory("negan-dst-");

    await fs.mkdir(path.join(sourceRoot, "src"), { recursive: true });
    await fs.writeFile(path.join(sourceRoot, ".env"), "SECRET=123", "utf8");
    await fs.writeFile(path.join(sourceRoot, "src", "index.ts"), "export const x = 1;\n", "utf8");

    const listResult = await fileAdapter.listEntries(sourceRoot);
    expect(listResult.ok).toBe(true);

    if (!listResult.ok) {
      return;
    }

    const filtered = filterWorkspaceCopyEntries({ entries: listResult.value });
    expect(filtered.allowedPaths).toContain("src/index.ts");
    expect(filtered.excludedSensitive).toContain(".env");

    const copyResult = await fileAdapter.copyAllowedFiles(sourceRoot, targetRoot, filtered.allowedPaths);
    expect(copyResult.ok).toBe(true);

    const copiedExists = await fileAdapter.exists(targetRoot, "src/index.ts");
    const envCopied = await fileAdapter.exists(targetRoot, ".env");

    expect(copiedExists).toEqual({ ok: true, value: true });
    expect(envCopied).toEqual({ ok: true, value: false });
  });

  it("rejects path traversal and applies diffs atomically", async () => {
    const projectRoot = await createTempDirectory("negan-apply-");

    await fs.writeFile(path.join(projectRoot, "a.txt"), "before", "utf8");

    const traversalHash = await fileAdapter.hashFile(projectRoot, "../outside.txt");
    expect(traversalHash.ok).toBe(false);

    const applyResult = await fileAdapter.applyDiffAtomically(projectRoot, [
      {
        relativePath: "a.txt",
        kind: "modified",
        oldContent: "before",
        newContent: "after",
        isBinary: false,
      },
      {
        relativePath: "nested/b.txt",
        kind: "created",
        oldContent: null,
        newContent: "hello",
        isBinary: false,
      },
    ]);

    expect(applyResult.ok).toBe(true);
    expect(await fs.readFile(path.join(projectRoot, "a.txt"), "utf8")).toBe("after");
    expect(await fs.readFile(path.join(projectRoot, "nested", "b.txt"), "utf8")).toBe("hello");
  });
});
