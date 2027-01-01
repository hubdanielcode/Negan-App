import bcrypt from "bcryptjs";
import { createAppError, failure, ok, type Result } from "@/shared/errors";
import { BCRYPT_COST, validateNewPassword } from "../domain/password-policy";

/* - Hash Dummy de Tempo Constante - */

// Hash constante de custo 12 usado quando o email não existe, evitando enumeração por tempo de resposta (Regra 05).

const DUMMY_BCRYPT_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO6tA9vM7k5hT5H3W1pB6jY8u3Z5u7Z6e";

/* - Serviço Assíncrono de Senhas - */

// Usa apenas APIs assíncronas do bcryptjs para nunca travar o event loop (Regra 03).

export async function hashNewPassword(password: string): Promise<Result<string>> {
  const check = validateNewPassword(password);

  if (!check.valid) {
    return failure(
      createAppError(
        "INVALID_PASSWORD_POLICY",
        check.reason === "TOO_SHORT"
          ? "A senha deve ter pelo menos 12 caracteres."
          : "A senha excede o limite máximo de 72 bytes.",
        "Escolha uma senha entre 12 caracteres e 72 bytes e tente novamente.",
      ),
    );
  }

  const hash = await bcrypt.hash(password, BCRYPT_COST);

  return ok(hash);
}

export async function verifyPasswordConstantTime(
  password: string,
  storedHash: string | null | undefined,
): Promise<boolean> {
  if (!storedHash) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    return false;
  }

  return bcrypt.compare(password, storedHash);
}
