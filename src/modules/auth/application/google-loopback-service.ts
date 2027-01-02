import "server-only";
import { z } from "zod";
import { createGoogleLoopbackHandoff } from "@/modules/auth/domain/google-loopback-handoff";
import { prisma } from "@/shared/database/prisma";

const GOOGLE_REQUEST_TIMEOUT_MILLISECONDS = 10_000;

/* - Schemas de Validação - */

export const googleLoopbackInputSchema = z.object({
  code: z.string().min(1).max(2048),
  codeVerifier: z.string().min(43).max(128),
  redirectUri: z
    .string()
    .url()
    .refine((value) => {
      const parsed = new URL(value);
      return (
        parsed.protocol === "http:" &&
        parsed.hostname === "127.0.0.1" &&
        (parsed.pathname === "/callback" || parsed.pathname === "/api/auth/google-callback")
      );
    }),
});

const googleTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
  expires_in: z.number().optional(),
  scope: z.string().optional(),
  id_token: z.string().optional(),
  refresh_token: z.string().optional(),
});

const googleUserInfoSchema = z.object({
  sub: z.string().min(1),
  email: z.string().email(),
  email_verified: z.boolean(),
  name: z.string().optional(),
  picture: z.string().url().optional(),
});

/* - Troca de Código PKCE e Vinculação Segura de Conta (ADR-011 / Regra 05) - */

export async function exchangeGoogleLoopbackCode(rawInput: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<string | null> {
  const parsedInput = googleLoopbackInputSchema.safeParse(rawInput);

  if (!parsedInput.success) {
    return null;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  const tokenBody = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    code: parsedInput.data.code,
    code_verifier: parsedInput.data.codeVerifier,
    redirect_uri: parsedInput.data.redirectUri,
    grant_type: "authorization_code",
  });

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: tokenBody.toString(),
    signal: AbortSignal.timeout(GOOGLE_REQUEST_TIMEOUT_MILLISECONDS),
  });

  if (!tokenResponse.ok) {
    return null;
  }

  const parsedToken = googleTokenResponseSchema.safeParse(await tokenResponse.json());

  if (!parsedToken.success) {
    return null;
  }

  const userInfoResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${parsedToken.data.access_token}` },
    signal: AbortSignal.timeout(GOOGLE_REQUEST_TIMEOUT_MILLISECONDS),
  });

  if (!userInfoResponse.ok) {
    return null;
  }

  const parsedProfile = googleUserInfoSchema.safeParse(await userInfoResponse.json());

  // Exige email verificado pelo Google antes de criar ou vincular a conta (Regra 05 / ADR-011).

  if (!parsedProfile.success || parsedProfile.data.email_verified !== true) {
    return null;
  }

  const normalizedEmail = parsedProfile.data.email.toLowerCase();
  const googleSub = parsedProfile.data.sub;

  const existingAccount = await prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: googleSub,
      },
    },
    select: { userId: true },
  });

  let userId = existingAccount?.userId;

  if (!userId) {
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existingUser) {
      userId = existingUser.id;

      await prisma.user.update({
        where: { id: userId },
        data: {
          googleSub,
          emailVerified: new Date(),
          name: parsedProfile.data.name ?? undefined,
          image: parsedProfile.data.picture ?? undefined,
        },
      });
    } else {
      const createdUser = await prisma.user.create({
        data: {
          email: normalizedEmail,
          googleSub,
          emailVerified: new Date(),
          name: parsedProfile.data.name ?? null,
          image: parsedProfile.data.picture ?? null,
        },
        select: { id: true },
      });

      userId = createdUser.id;
    }

    await prisma.account.create({
      data: {
        userId,
        type: "oauth",
        provider: "google",
        providerAccountId: googleSub,
        token_type: parsedToken.data.token_type ?? null,
        scope: parsedToken.data.scope ?? null,
      },
    });
  }

  return createGoogleLoopbackHandoff(userId);
}
