import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./padrao.css";

// Fontes do padrão visual (SPEC-010). Sem carregar, o texto cai na fonte do sistema.
const inter = Inter({ subsets: ["latin"], variable: "--fonte-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--fonte-space-grotesk", display: "swap" });

export const metadata: Metadata = {
  title: "FUP generator",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
