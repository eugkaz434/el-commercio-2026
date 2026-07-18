import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "EL COMMERCIO 2026 — Chavara Public School, Pala",
    template: "%s · EL COMMERCIO 2026",
  },
  description:
    "EL COMMERCIO 2026 — the commerce fest of Chavara Public School, Pala. Events, registrations, results and more.",
  keywords: [
    "EL COMMERCIO",
    "commerce fest",
    "Chavara Public School",
    "Pala",
    "school fest 2026",
  ],
  openGraph: {
    title: "EL COMMERCIO 2026",
    description:
      "The commerce fest of Chavara Public School, Pala. The market opens soon.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#081229",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased`}
      >
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
