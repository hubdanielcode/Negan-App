import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Negan — Plataforma de Engenharia de Software",
  description: "Interface do ambiente pessoal de engenharia com agente isolado.",
};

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
