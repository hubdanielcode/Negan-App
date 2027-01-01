import type { Result } from "@/shared/errors";

/* - Configuração da Sandbox - */

export interface SandboxLimits {
  readonly cpuCount: number;
  readonly memoryMegabytes: number;
  readonly pidsLimit: number;
  readonly timeoutMilliseconds: number;
}

export interface SandboxStartRequest {
  readonly workCopyPath: string;

  // Volume separado preserva o login do agy entre execuções efêmeras (--rm) sem expor ao projeto.

  readonly sessionVolumePath: string;
  readonly image: string;
  readonly limits: SandboxLimits;
}

export interface SandboxHandle {
  readonly containerId: string;
}

/* - Porta da Sandbox - */

// Isola a execução em contêiner endurecido para conter prompt injection e comandos destrutivos.

export interface SandboxPort {
  isAvailable(): Promise<boolean>;

  start(request: SandboxStartRequest): Promise<Result<SandboxHandle>>;

  // Chamado no finally/cancelamento para nunca deixar contêiner órfão consumindo recursos.

  stop(handle: SandboxHandle): Promise<Result<void>>;
}
