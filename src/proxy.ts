import NextAuth from "next-auth";
import { authConfiguration } from "@/auth.config";

/* - Proteção de Borda (Sem Prisma) - */

// Valida apenas assinatura e expiração do JWT na borda; checagem de sessionVersion ocorre no runtime Node.js.

const { auth } = NextAuth(authConfiguration);

export default auth;

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|logo/).*)"],
};
