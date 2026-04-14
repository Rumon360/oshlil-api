import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const cormorant = Geist({
  subsets: ["latin"],
  weight: ["300"],
  variable: "--font-display",
  display: "swap",
});

const inter = Geist({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Oshlil API — Bangla and English Content Moderation API",
  description:
    "Semantic content moderation for Bangla and English. Detect offensive content via similarity search",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${GeistMono.variable}`}
    >
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
