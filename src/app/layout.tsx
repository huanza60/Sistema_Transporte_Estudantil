import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Transporte Estudantil - Tete",
  description: "Sistema de Gestão de Transporte Estudantil da Província de Tete",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}
