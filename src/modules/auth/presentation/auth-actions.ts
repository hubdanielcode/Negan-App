"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginCredentialsSchema } from "@/modules/auth";
import { exchangeGoogleLoopbackCode } from "@/modules/auth/application/google-loopback-service";

/* - Ações de Autenticação no Servidor - */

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

export async function loginWithGoogleAction(): Promise<void> {
  await signIn("google", { redirectTo: "/" });
}

export async function completeGoogleLoopbackAction(rawInput: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<CredentialsLoginResult> {
  try {
    const handoffToken = await exchangeGoogleLoopbackCode(rawInput);

    if (!handoffToken) {
      return { ok: false, code: "AUTH_FAILED" };
    }

    await signIn("google-loopback", {
      handoffToken,
      redirect: false,
    });

    return { ok: true };
  } catch (error: unknown) {
    if (error instanceof AuthError) {
      return { ok: false, code: "AUTH_FAILED" };
    }

    console.error("AUTH_GOOGLE_LOOPBACK_FAILED", {
      name: error instanceof Error ? error.name : "UnknownError",
    });

    return { ok: false, code: "AUTH_FAILED" };
  }
}

export async function logoutAction(): Promise<{ ok: boolean }> {
  await signOut({ redirect: false });

  return { ok: true };
}
