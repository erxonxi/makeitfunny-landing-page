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
	title: "Make It Funny - DJ / Productor - Mentalcore, Acidcore, NeoRave",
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
				<link rel="preload" href="/images/bg.webp" as="image" />
			</head>

			<body className={`${geistSans.variable} ${geistMono.variable}`}>
				<Layout>{children}</Layout>
			</body>
		</html>
	);
}
