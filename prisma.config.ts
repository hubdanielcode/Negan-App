import { defineConfig, env } from "prisma/config";

try {
  process.loadEnvFile?.();
} catch {
  // Ignora quando as variáveis já vêm do ambiente (ex.: CI ou Electron).
}

export default defineConfig({
  schema: "src/prisma/schema.prisma",
  migrations: {
    path: "src/prisma/migrations",
  },
  datasource: {
    // Session pooler (porta 5432) para migrações em redes IPv4 sem depender de conexão direta IPv6.
    url: env("DIRECT_URL"),
  },
});
