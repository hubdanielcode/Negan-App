import "server-only";
import { prisma } from "@/shared/database/prisma";

/* - Persistência e Vinculação de Conta Google (Prisma) - */

export async function resolveOrLinkGoogleUser(input: {
  readonly normalizedEmail: string;
  readonly googleSub: string;
  readonly name?: string;
  readonly picture?: string;
  readonly tokenType?: string;
  readonly scope?: string;
}): Promise<string> {
  const existingAccount = await prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: input.googleSub,
      },
    },
    select: { userId: true },
  });

  if (existingAccount?.userId) {
    return existingAccount.userId;
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: input.normalizedEmail },
    select: { id: true },
  });

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;

    await prisma.user.update({
      where: { id: userId },
      data: {
        googleSub: input.googleSub,
        emailVerified: new Date(),
        name: input.name ?? undefined,
        image: input.picture ?? undefined,
      },
    });
  } else {
    const createdUser = await prisma.user.create({
      data: {
        email: input.normalizedEmail,
        googleSub: input.googleSub,
        emailVerified: new Date(),
        name: input.name ?? null,
        image: input.picture ?? null,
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
      providerAccountId: input.googleSub,
      token_type: input.tokenType ?? null,
      scope: input.scope ?? null,
    },
  });

  return userId;
}
