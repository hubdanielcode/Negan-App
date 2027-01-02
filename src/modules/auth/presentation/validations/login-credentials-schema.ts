import { z } from "zod";
import {
  getUtf8ByteLength,
  MAX_PASSWORD_UTF8_BYTES,
} from "../../domain/password-policy";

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

export type LoginCredentialsInput = z.infer<typeof loginCredentialsSchema>;
