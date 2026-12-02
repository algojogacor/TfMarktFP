import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { ModeProvider } from "@/components/layout/ModeContext";
import "@/styles/globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Transfermarkt Flash Peak — by LEOZEO GAMING",
    template: "%s | Transfermarkt Flash Peak",
  },
  description:
    "Pusat data market value, nilai transfer Aturan A–E, sparring board, media berita, dan turnamen komunitas Flash Peak.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <ModeProvider>
          <AppHeader />
          <div className="flex-1">{children}</div>
          <AppFooter />
        </ModeProvider>
      </body>
    </html>
  );
}
