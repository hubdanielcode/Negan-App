/* - Contrato de Erro - */

// Formato fixo para impedir vazamento de stack traces ou erros crus de SQL/ACP na UI (Regra 08).

export interface AppErrorPayload {
  readonly code: string;
  readonly cause: string;
  readonly action: string;
}

/* - Result Type - */

// Retorno tipado evita exceções não tratadas atravessando fronteiras entre Core e UI.

export type Result<T, E = AppErrorPayload> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E = AppErrorPayload>(error: E): Result<never, E> {
  return { ok: false, error };
}

export function createAppError(code: string, cause: string, action: string): AppErrorPayload {
  return { code, cause, action };
}
