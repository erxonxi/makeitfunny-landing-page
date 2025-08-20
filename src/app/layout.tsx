import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../styles/globals.css";
import Layout from "@/components/layout/Layout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  icons: {
    icon: "/images/icon.webp",
  },
  title: "Make It Funny",
  description:
    "Explorando los límites del Mentalcore, Acidcore y NeoRave con una filosofía clara: hagas lo que hagas, hazlo divertido.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preload" href="/images/icon.webp" as="image" />
        <link rel="preload" href="/images/bg.webp" as="image" />

        <link rel="icon" href="/images/icon.webp" />

        {process.env.NODE_ENV === "production" && (
          <script
            defer
            src="https://tracking.makeitfunny.es/script.js"
            data-website-id="6b5f11af-8795-49ff-9040-2aa80715b627"
          />
        )}
      </head>

      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
