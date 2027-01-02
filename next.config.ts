import path from "node:path";
import type { NextConfig } from "next";

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // Obrigatório no Prisma 7 + driver adapter para impedir o Webpack de empacotar módulos nativos/pg.
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "bcryptjs"],
  images: {
    unoptimized: true,
  },
  webpack(config, { dev }) {
    // Evita eval-source-map em desenvolvimento para que a CSP estrita (sem unsafe-eval) não bloqueie a hidratação.
    if (dev) {
      config.devtool = "source-map";
    }

    return config;
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
