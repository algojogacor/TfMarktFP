import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Transfermarkt Flash Peak — by LEOZEO GAMING",
  description:
    "Pusat data market value, nilai transfer, sparring board, media komunitas, dan turnamen Flash Peak.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
