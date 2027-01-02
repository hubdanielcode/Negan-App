"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { exchangeGoogleLoopbackCode } from "@/modules/auth/application/google-loopback-service";
import type { CredentialsLoginResult } from "./login-with-credentials-action";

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
