import { describe, expect, it } from "vitest";
import { createProjectInputSchema } from "@/modules/execution/presentation/validations/create-project-input-schema";

describe("Project input schemas", () => {
  it("accepts a valid project name and Windows path", () => {
    const parsed = createProjectInputSchema.safeParse({
      name: "Negan",
      path: "C:\\Users\\Login\\Projetos\\Negan",
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects empty name or path", () => {
    expect(createProjectInputSchema.safeParse({ name: "  ", path: "C:\\Repo" }).success).toBe(false);
    expect(createProjectInputSchema.safeParse({ name: "Repo", path: " " }).success).toBe(false);
  });

  it("rejects path traversal and null bytes", () => {
    expect(
      createProjectInputSchema.safeParse({ name: "Repo", path: "C:\\Repo\\..\\Secret" }).success,
    ).toBe(false);
    expect(
      createProjectInputSchema.safeParse({ name: "Repo", path: "C:\\Repo\0" }).success,
    ).toBe(false);
  });
});
