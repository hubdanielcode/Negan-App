import { describe, expect, it } from "vitest";
import { buildHardenedDockerRunArguments } from "@/modules/execution/domain/docker-arguments";

describe("Hardened Docker sandbox arguments", () => {
  it("includes all mandatory isolation flags and never mounts docker.sock", () => {
    const args = buildHardenedDockerRunArguments({
      workCopyPath: "C:\\Temp\\negan-copy",
      sessionVolumePath: "C:\\Temp\\negan-session",
      image: "negan-agent:latest",
      limits: {
        cpuCount: 2,
        memoryMegabytes: 2048,
        pidsLimit: 256,
        timeoutMilliseconds: 300_000,
      },
    });

    expect(args).toContain("--rm");
    expect(args).toContain("--cap-drop=ALL");
    expect(args).toContain("no-new-privileges:true");
    expect(args).toContain("--read-only");
    expect(args).toContain("1000:1000");
    expect(args.join(" ")).not.toContain("docker.sock");
    expect(args.join(" ")).toContain("target=/workspace");
  });
});
