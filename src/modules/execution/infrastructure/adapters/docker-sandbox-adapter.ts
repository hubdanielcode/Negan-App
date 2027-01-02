import "server-only";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type { SandboxHandle, SandboxPort, SandboxStartRequest } from "@/shared/ports/sandbox-port";
import { buildHardenedDockerRunArguments, sandboxStartRequestSchema } from "../../domain/docker-arguments";

const execFileAsync = promisify(execFile);

/* - Adaptador Docker Endurecido (SandboxPort) - */

export class DockerSandboxAdapter implements SandboxPort {
  async isAvailable(): Promise<boolean> {
    try {
      await execFileAsync("docker", ["info", "--format", "{{.ServerVersion}}"], {
        timeout: 5000,
        windowsHide: true,
      });

      return true;
    } catch {
      return false;
    }
  }

  async start(request: SandboxStartRequest): Promise<Result<SandboxHandle>> {
    const parsed = sandboxStartRequestSchema.safeParse(request);

    if (!parsed.success) {
      return failure(
        createAppError(
          "SANDBOX_INVALID_CONFIG",
          "Configuração da sandbox inválida.",
          "Verifique os caminhos da cópia de trabalho e os limites do contêiner.",
        ),
      );
    }

    const args = buildHardenedDockerRunArguments(parsed.data);

    try {
      const { stdout } = await execFileAsync("docker", args, {
        timeout: 30_000,
        windowsHide: true,
      });

      const containerId = stdout.trim();

      if (!containerId) {
        return failure(
          createAppError(
            "SANDBOX_START_ERROR",
            "O Docker não retornou o identificador do contêiner.",
            "Verifique se o Docker Desktop está em execução.",
          ),
        );
      }

      return ok({ containerId });
    } catch (error: unknown) {
      console.error("SANDBOX_START_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "SANDBOX_UNAVAILABLE",
          "Não foi possível iniciar o contêiner isolado do agente.",
          "Verifique se o Docker Desktop está aberto e se a imagem foi construída.",
        ),
      );
    }
  }

  async stop(handle: SandboxHandle): Promise<Result<void>> {
    if (!/^[a-zA-Z0-9_-]{6,128}$/.test(handle.containerId)) {
      return failure(
        createAppError("SANDBOX_INVALID_ID", "Identificador do contêiner inválido.", "Encerre manualmente se necessário."),
      );
    }

    try {
      await execFileAsync("docker", ["rm", "-f", handle.containerId], {
        timeout: 10_000,
        windowsHide: true,
      });

      return ok(undefined);
    } catch (error: unknown) {
      console.error("SANDBOX_STOP_FAILED", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      return failure(
        createAppError(
          "SANDBOX_STOP_ERROR",
          "Não foi possível encerrar o contêiner da execução.",
          "Verifique o Docker Desktop caso o contêiner ainda esteja ativo.",
        ),
      );
    }
  }
}
