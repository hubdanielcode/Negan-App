import "server-only";
import fs from "node:fs";
import path from "node:path";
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

function resolveSupabaseCaCertificate(): string | undefined {
  const configuredPath = process.env.DATABASE_SSL_CA_PATH
    ? path.resolve(process.cwd(), process.env.DATABASE_SSL_CA_PATH)
    : path.join(process.cwd(), "src", "prisma", "prod-ca-2021.crt");

  if (fs.existsSync(configuredPath)) {
    return fs.readFileSync(configuredPath, "utf8");
  }

  return undefined;
}

function createPrismaClient(connectionString: string | undefined): PrismaClient {
  const isRemoteSupabase =
    typeof connectionString === "string" &&
    (connectionString.includes("supabase.com") || connectionString.includes("supabase.co"));

  // Exige verificação TLS estrita (Regra 04); nunca usar rejectUnauthorized: false.

  const caCertificate = isRemoteSupabase ? resolveSupabaseCaCertificate() : undefined;

  const pool = new Pool({
    connectionString,
    max: 10,
    ssl: isRemoteSupabase
      ? {
          rejectUnauthorized: true,
          ...(caCertificate ? { ca: caCertificate } : {}),
        }
      : undefined,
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
