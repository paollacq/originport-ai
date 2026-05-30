import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OriginPort AI — Onchain Provenance Receipts on Portaldot",
  description: "AI-powered workflow for creating verifiable provenance receipts on Portaldot. Upload a file, get an AI receipt plan, anchor content hashes on-chain using POT.",
  keywords: ["Portaldot", "onchain provenance", "AI workflow", "ink! contract", "receipt", "POT", "blockchain"],
  openGraph: {
    title: "OriginPort AI — Onchain Provenance Receipts",
    description: "Turn AI-era work into verifiable onchain provenance receipts on Portaldot.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
