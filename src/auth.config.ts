import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

/* - Configuração Edge-Safe do Auth.js - */

// Mantida sem Prisma ou bcryptjs para que src/proxy.ts valide apenas assinatura e expiração do JWT (Regra 05).

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const authConfiguration: NextAuthConfig = {
  // Necessário porque o shell Electron inicia o Next.js em porta aleatória em 127.0.0.1.

  trustHost: true,
  basePath: "/api/auth",

  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },

  cookies: {
    sessionToken: {
      name: "__Secure-negan.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: true,
      },
    },
  },

  providers: [
    ...(googleClientId && googleClientSecret
      ? [
          Google({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            allowDangerousEmailAccountLinking: false,
          }),
        ]
      : []),
  ],

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sessionVersion = (user as { sessionVersion?: number }).sessionVersion ?? 1;
      }

      return token;
    },

    session({ session, token }) {
      if (token.invalidated) {
        return { ...session, user: undefined as never };
      }

      if (session.user && token.sub) {
        session.user.id = token.sub;
        (session.user as { sessionVersion?: number }).sessionVersion =
          typeof token.sessionVersion === "number" ? token.sessionVersion : 1;
      }

      return session;
    },
  },
};
