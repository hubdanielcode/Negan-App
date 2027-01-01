import type { Metadata } from "next";
import "./globals.css";

/* - Metadados da Aplicação - */

export const metadata: Metadata = {
  title: "Negan — Plataforma de Engenharia de Software",
  description: "Interface do ambiente pessoal de engenharia com agente isolado.",
};

/* - Layout Raiz - */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">

      <body>{children}</body>

    </html>
  );
}
