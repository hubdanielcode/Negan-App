import { z } from "zod";
import {
  getUtf8ByteLength,
  MAX_PASSWORD_UTF8_BYTES,
  MIN_PASSWORD_CHARACTERS,
} from "../domain/password-policy";

/* - Schemas Zod de Autenticação - */

// No login não aplicamos regras de complexidade para não bloquear contas existentes nem vazar política (Regra 07).

export const loginCredentialsSchema = z.object({
  email: z.string().trim().email("Informe um email válido."),
  password: z
    .string()
    .min(1, "Informe a senha.")
    .refine((value) => getUtf8ByteLength(value) <= MAX_PASSWORD_UTF8_BYTES, {
      message: "Credenciais inválidas.",
    }),
});

export const setPasswordSchema = z.object({
  password: z
    .string()
    .min(MIN_PASSWORD_CHARACTERS, "A senha deve ter pelo menos 12 caracteres.")
    .refine((value) => getUtf8ByteLength(value) <= MAX_PASSWORD_UTF8_BYTES, {
      message: "A senha excede o limite máximo de 72 bytes UTF-8.",
    }),
});

export type LoginCredentialsInput = z.infer<typeof loginCredentialsSchema>;

export type SetPasswordInput = z.infer<typeof setPasswordSchema>;
