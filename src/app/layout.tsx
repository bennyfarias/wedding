import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Benjamin & Kimberly — 10.04.2027",
  description:
    "Ensaio pré-wedding, convite interativo e confirmação de presença para o casamento de Benjamin & Kimberly em 10 de Abril de 2027.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F6F3EC] text-[#181614] font-sans antialiased selection:bg-[#1C2621] selection:text-[#F6F3EC] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
