import { z } from "zod";
import type { SandboxStartRequest } from "@/shared/ports/sandbox-port";

/* - Validação e Montagem de Argumentos Docker Endurecidos - */

export const sandboxStartRequestSchema = z.object({
  workCopyPath: z.string().trim().min(1).max(500).refine((value) => !value.includes("\0")),
  sessionVolumePath: z.string().trim().min(1).max(500).refine((value) => !value.includes("\0")),
  image: z.string().trim().regex(/^[a-zA-Z0-9._:/-]{1,200}$/),
  limits: z.object({
    cpuCount: z.number().positive().max(16),
    memoryMegabytes: z.number().int().min(128).max(32768),
    pidsLimit: z.number().int().min(16).max(4096),
    timeoutMilliseconds: z.number().int().min(1000).max(3_600_000),
  }),
});

export function buildHardenedDockerRunArguments(request: SandboxStartRequest): string[] {
  // Contêiner endurecido: usuário não root, --cap-drop=ALL, no-new-privileges e raiz somente leitura (GEMINI.md seção 5).

  return [
    "run",
    "--rm",
    "--detach",
    "--user",
    "1000:1000",
    "--cap-drop=ALL",
    "--security-opt",
    "no-new-privileges:true",
    "--read-only",
    "--tmpfs",
    "/tmp:rw,noexec,nosuid,size=256m",
    "--cpus",
    String(request.limits.cpuCount),
    "--memory",
    `${request.limits.memoryMegabytes}m`,
    "--pids-limit",
    String(request.limits.pidsLimit),
    "--workdir",
    "/workspace",
    "--mount",
    `type=bind,source=${request.workCopyPath},target=/workspace`,
    "--mount",
    `type=bind,source=${request.sessionVolumePath},target=/home/agent/.agy`,
    request.image,
    "sleep",
    String(Math.ceil(request.limits.timeoutMilliseconds / 1000)),
  ];
}
