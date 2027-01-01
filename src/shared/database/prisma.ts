import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/prisma/generated/prisma/client";

/* - Singleton do Prisma 7 com Pool Postgres - */

// Reaproveita o client entre hot reloads em desenvolvimento para não esgotar conexões do pooler.

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  postgresPool: Pool | undefined;
  prismaConnectionString: string | undefined;
};

function createPrismaClient(connectionString: string | undefined): PrismaClient {
  const isRemoteSupabase =
    typeof connectionString === "string" &&
    (connectionString.includes("supabase.com") || connectionString.includes("supabase.co"));

  // Exige verificação TLS estrita (Regra 04); nunca usar rejectUnauthorized: false.

  const pool = new Pool({
    connectionString,
    max: 10,
    ssl: isRemoteSupabase ? { rejectUnauthorized: true } : undefined,
  });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.postgresPool?.end().catch(() => {
      console.warn("[prisma] Falha ao encerrar pool anterior durante reload.");
    });

    globalForPrisma.postgresPool = pool;
    globalForPrisma.prismaConnectionString = connectionString;
  }

  return new PrismaClient({
    adapter: new PrismaPg(pool),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

const currentUrl = process.env.DATABASE_URL;

export const prisma =
  globalForPrisma.prisma && globalForPrisma.prismaConnectionString === currentUrl
    ? globalForPrisma.prisma
    : createPrismaClient(currentUrl);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
