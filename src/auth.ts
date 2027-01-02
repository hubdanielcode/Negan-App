import "server-only";
import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfiguration } from "@/auth.config";
import {
  loginCredentialsSchema,
  verifyPasswordConstantTime,
} from "@/modules/auth";
import { consumeGoogleLoopbackHandoff } from "@/modules/auth/domain/google-loopback-handoff";
import { prisma } from "@/shared/database/prisma";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MILLISECONDS = 15 * 60 * 1000;

/* - Instância Completa do Auth.js (Runtime Node.js) - */

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfiguration,
  adapter: PrismaAdapter(prisma),

  providers: [
    ...authConfiguration.providers,

    Credentials({
      name: "Email e senha",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
      },

      async authorize(rawCredentials) {
        const parsed = loginCredentialsSchema.safeParse(rawCredentials);

        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();

        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            passwordHash: true,
            failedLoginAttempts: true,
            lockedUntil: true,
            sessionVersion: true,
          },
        });

        const now = new Date();
        const isLocked = user?.lockedUntil !== null && user?.lockedUntil !== undefined && user.lockedUntil > now;

        // Executa comparação dummy mesmo se bloqueado/inexistente para evitar enumeração por tempo (Regra 05).

        const passwordOk = await verifyPasswordConstantTime(
          parsed.data.password,
          isLocked ? null : user?.passwordHash,
        );

        if (!user || isLocked || !passwordOk) {
          if (user && !isLocked) {
            const nextAttempts = user.failedLoginAttempts + 1;
            const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;

            await prisma.user.update({
              where: { id: user.id },
              data: {
                failedLoginAttempts: nextAttempts,
                lockedUntil: shouldLock ? new Date(now.getTime() + LOCK_DURATION_MILLISECONDS) : null,
              },
            });
          }

          return null;
        }

        if (user.failedLoginAttempts > 0 || user.lockedUntil !== null) {
          await prisma.user.update({
            where: { id: user.id },
            data: { failedLoginAttempts: 0, lockedUntil: null },
          });
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          sessionVersion: user.sessionVersion,
        };
      },
    }),

    Credentials({
      id: "google-loopback",
      name: "Google Loopback",
      credentials: {
        handoffToken: { label: "Token", type: "text" },
      },

      async authorize(rawCredentials) {
        const handoffToken =
          typeof rawCredentials?.handoffToken === "string" ? rawCredentials.handoffToken : "";

        const userId = await consumeGoogleLoopbackHandoff(handoffToken);

        if (!userId) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            email: true,
            name: true,
            sessionVersion: true,
          },
        });

        if (!user) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],

  callbacks: {
    ...authConfiguration.callbacks,

    async signIn({ account, profile }) {
      if (account?.provider === "google") {
        // Exige email verificado pelo Google antes de permitir login ou vinculação (Regra 05 / ADR-011).

        const emailVerified = (profile as { email_verified?: boolean } | undefined)?.email_verified;

        if (emailVerified !== true) {
          return false;
        }
      }

      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sessionVersion = (user as { sessionVersion?: number }).sessionVersion ?? 1;
        token.invalidated = false;

        return token;
      }

      if (token.sub) {
        const storedUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { sessionVersion: true },
        });

        // Invalida tokens antigos quando a senha é trocada ou sessões são revogadas (Regra 05).

        if (!storedUser || storedUser.sessionVersion !== token.sessionVersion) {
          token.invalidated = true;
        }
      }

      return token;
    },
  },
});
