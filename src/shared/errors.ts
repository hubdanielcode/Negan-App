/* - Contrato de Erro - */

// Formato fixo para impedir vazamento de stack traces ou erros crus de SQL/ACP na UI (Regra 08).

export interface AppErrorPayload {
  readonly code: string;
  readonly cause: string;
  readonly action: string;
}

/* - Result Type - */

// Retorno tipado evita exceções não tratadas atravessando fronteiras entre Core e UI.

export type Result<ValueType, ErrorType = AppErrorPayload> =
  | { readonly ok: true; readonly value: ValueType }
  | { readonly ok: false; readonly error: ErrorType };

export function ok<ValueType>(value: ValueType): Result<ValueType, never> {
  return { ok: true, value };
}

export function failure<ErrorType = AppErrorPayload>(error: ErrorType): Result<never, ErrorType> {
  return { ok: false, error };
}

export function createAppError(
  code: string,
  cause: string,
  action: string,
): AppErrorPayload {
  return { code, cause, action };
}
