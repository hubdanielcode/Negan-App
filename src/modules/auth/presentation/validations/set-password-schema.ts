import { z } from "zod";
import {
  getUtf8ByteLength,
  MAX_PASSWORD_UTF8_BYTES,
  MIN_PASSWORD_CHARACTERS,
} from "../../domain/password-policy";

export const setPasswordSchema = z.object({
  password: z
    .string()
    .min(MIN_PASSWORD_CHARACTERS, "A senha deve ter pelo menos 12 caracteres.")
    .refine((value) => getUtf8ByteLength(value) <= MAX_PASSWORD_UTF8_BYTES, {
      message: "A senha excede o limite máximo de 72 bytes UTF-8.",
    }),
});

export type SetPasswordInput = z.infer<typeof setPasswordSchema>;
