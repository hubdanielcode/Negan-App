import type { Result } from "@/shared/errors";

/* - Telemetria e Eventos do Provedor - */

// Campos refletem o payload real de usage retornado pelo agy via ACP (validado na PoC 1).

export interface TokenUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly cachedReadTokens?: number;
  readonly cachedWriteTokens?: number;
  readonly thoughtTokens?: number;
  readonly totalTokens: number;
}

export type ProviderEvent =
  | { readonly type: "message"; readonly text: string }
  | { readonly type: "tool_call"; readonly name: string; readonly summary: string }
  | { readonly type: "usage"; readonly usage: TokenUsage }
  | { readonly type: "completed"; readonly stopReason: string; readonly usage?: TokenUsage };

export interface ProviderSessionRequest {

  // Deve apontar sempre para a cópia isolada, nunca para a pasta real do projeto.

  readonly workspacePath: string;
  readonly prompt: string;

  // Permite abortar a chamada caso o usuário pressione Esc ou atinja o limite de tempo/custo.

  readonly signal?: AbortSignal;
}

/* - Porta do Provedor - */

// Mantém o protocolo ACP restrito ao adaptador, permitindo trocar de provedor sem afetar o Core.

export interface ProviderPort {
  runPrompt(
    request: ProviderSessionRequest,
    onEvent: (event: ProviderEvent) => void | Promise<void>,
  ): Promise<Result<{ readonly stopReason: string; readonly usage?: TokenUsage }>>;

  cancel(sessionId: string): Promise<Result<void>>;
}
