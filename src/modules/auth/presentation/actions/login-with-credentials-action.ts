"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { loginCredentialsSchema } from "../validations/login-credentials-schema";

export interface CredentialsLoginResult {
  ok: boolean;
  code?: "AUTH_FAILED";
}

export async function loginWithCredentialsAction(rawInput: {
  email: string;
  password: string;
}): Promise<CredentialsLoginResult> {
  const parsed = loginCredentialsSchema.safeParse(rawInput);

  if (!parsed.success) {
    return { ok: false, code: "AUTH_FAILED" };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    return { ok: true };
  } catch (error: unknown) {
    // Regra 05/08: retorna sempre a mesma falha genérica e nunca registra objeto de erro bruto.
    if (error instanceof AuthError) {
      return { ok: false, code: "AUTH_FAILED" };
    }

    console.error("AUTH_CREDENTIALS_LOGIN_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });

    return { ok: false, code: "AUTH_FAILED" };
  }
}
