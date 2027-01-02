import "server-only";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import readline from "node:readline";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import type {
  ProviderEvent,
  ProviderPort,
  ProviderSessionRequest,
  TokenUsage,
} from "@/shared/ports/provider-port";
import { parseAcpOutputLine } from "../../domain/acp-event-parser";

const DEFAULT_INACTIVITY_TIMEOUT_MILLISECONDS = 45_000;

export interface AcpAdapterOptions {
  readonly command?: string;
  readonly baseArguments?: readonly string[];
  readonly inactivityTimeoutMilliseconds?: number;
}

function generateSessionIdentifier(): string {
  const bytes = new Uint8Array(16);

  globalThis.crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/* - Adaptador ACP em Processo Separado (ProviderPort) - */

export class AcpProviderAdapter implements ProviderPort {
  private readonly activeProcesses = new Map<string, ChildProcessWithoutNullStreams>();
  private readonly command: string;
  private readonly baseArguments: readonly string[];
  private readonly inactivityTimeoutMilliseconds: number;

  constructor(options: AcpAdapterOptions = {}) {
    this.command = options.command ?? "agy";
    this.baseArguments = options.baseArguments ?? ["--acp"];
    this.inactivityTimeoutMilliseconds =
      options.inactivityTimeoutMilliseconds ?? DEFAULT_INACTIVITY_TIMEOUT_MILLISECONDS;
  }

  async runPrompt(
    request: ProviderSessionRequest,
    onEvent: (event: ProviderEvent) => void | Promise<void>,
  ): Promise<Result<{ readonly stopReason: string; readonly usage?: TokenUsage }>> {
    if (request.signal?.aborted) {
      return failure(
        createAppError("EXECUTION_CANCELLED", "Execução cancelada antes de iniciar.", "Envie uma nova tarefa quando desejar."),
      );
    }

    const sessionIdentifier = generateSessionIdentifier();

    return new Promise((resolve) => {
      let settled = false;
      let latestUsage: TokenUsage | undefined;
      let finalStopReason = "end_turn";
      let inactivityTimer: ReturnType<typeof setTimeout> | null = null;

      const childProcess = spawn(this.command, [...this.baseArguments], {
        cwd: request.workspacePath,
        stdio: ["pipe", "pipe", "pipe"],
        windowsHide: true,
      });

      this.activeProcesses.set(sessionIdentifier, childProcess);

      const finish = (result: Result<{ readonly stopReason: string; readonly usage?: TokenUsage }>) => {
        if (settled) {
          return;
        }

        settled = true;

        if (inactivityTimer) {
          clearTimeout(inactivityTimer);
        }

        this.activeProcesses.delete(sessionIdentifier);
        request.signal?.removeEventListener("abort", onAbort);
        resolve(result);
      };

      const resetInactivityTimer = () => {
        if (inactivityTimer) {
          clearTimeout(inactivityTimer);
        }

        inactivityTimer = setTimeout(() => {
          if (!childProcess.killed) {
            childProcess.kill("SIGTERM");
          }

          finish(
            failure(
              createAppError(
                "AGENT_TIMEOUT",
                "O agente atingiu o limite de inatividade.",
                "Tente dividir a tarefa em passos menores ou aumentar o limite.",
              ),
            ),
          );
        }, this.inactivityTimeoutMilliseconds);
      };

      const onAbort = () => {
        if (!childProcess.killed) {
          childProcess.kill("SIGTERM");
        }

        finish(
          failure(
            createAppError("EXECUTION_CANCELLED", "Execução interrompida pelo usuário.", "Você pode enviar uma nova tarefa."),
          ),
        );
      };

      request.signal?.addEventListener("abort", onAbort, { once: true });
      resetInactivityTimer();

      const lineReader = readline.createInterface({ input: childProcess.stdout });

      lineReader.on("line", async (line) => {
        resetInactivityTimer();

        const event = parseAcpOutputLine(line);

        if (!event) {
          return;
        }

        if (event.type === "usage") {
          latestUsage = event.usage;
        } else if (event.type === "completed") {
          finalStopReason = event.stopReason;

          if (event.usage) {
            latestUsage = event.usage;
          }
        }

        await onEvent(event);
      });

      childProcess.on("error", (error: unknown) => {
        console.error("ACP_PROVIDER_PROCESS_ERROR", {
          name: error instanceof Error ? error.name : "UnknownError",
        });

        finish(
          failure(
            createAppError(
              "PROVIDER_UNAVAILABLE",
              "Não foi possível iniciar o processo do agente.",
              "Verifique se o provedor está disponível e tente novamente.",
            ),
          ),
        );
      });

      childProcess.on("close", (exitCode) => {
        lineReader.close();

        if (settled) {
          return;
        }

        if (exitCode !== 0 && exitCode !== null) {
          finish(
            failure(
              createAppError(
                "PROVIDER_FAILED",
                "O agente encerrou a execução com erro.",
                "Consulte os logs locais para detalhes e tente novamente.",
              ),
            ),
          );
          return;
        }

        finish(
          ok({
            stopReason: finalStopReason,
            ...(latestUsage ? { usage: latestUsage } : {}),
          }),
        );
      });

      childProcess.stdin.write(`${JSON.stringify({ type: "prompt", prompt: request.prompt })}\n`);
      childProcess.stdin.end();
    });
  }

  async cancel(sessionIdentifier: string): Promise<Result<void>> {
    const childProcess = this.activeProcesses.get(sessionIdentifier);

    if (childProcess && !childProcess.killed) {
      childProcess.kill("SIGTERM");
    }

    this.activeProcesses.delete(sessionIdentifier);

    return ok(undefined);
  }
}
