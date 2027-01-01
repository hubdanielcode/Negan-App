/* - Constantes de Política de Senha (Regra 07) - */

export const BCRYPT_COST = 12;

export const MIN_PASSWORD_CHARACTERS = 12;

// O bcrypt trunca silenciosamente acima de 72 bytes UTF-8; rejeitamos antes para evitar falsa sensação de segurança.

export const MAX_PASSWORD_UTF8_BYTES = 72;

export const AUTH_FAILED_CODE = "AUTH_FAILED";

/* - Validações Puras - */

export function getUtf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export type PasswordValidationResult =
  | { readonly valid: true }
  | { readonly valid: false; readonly reason: "TOO_SHORT" | "TOO_LONG_BYTES" };

// Nunca aplica trim() nem trunca a senha; espaços intencionais e acentos contam integralmente.

export function validateNewPassword(password: string): PasswordValidationResult {
  if (password.length < MIN_PASSWORD_CHARACTERS) {
    return { valid: false, reason: "TOO_SHORT" };
  }

  if (getUtf8ByteLength(password) > MAX_PASSWORD_UTF8_BYTES) {
    return { valid: false, reason: "TOO_LONG_BYTES" };
  }

  return { valid: true };
}

// Aceita apenas caminhos relativos da mesma origem para evitar open redirect pós-login (Regra 05).

export function isSafeRelativeRedirect(target: string): boolean {
  if (typeof target !== "string" || target.length === 0) {
    return false;
  }

  return target.startsWith("/") && !target.startsWith("//") && !target.includes("\\");
}

// Usa exclusivamente crypto.getRandomValues (Regra 07); proibido Math.random ou randomBytes.

export function generateSecureHexToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);

  globalThis.crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
