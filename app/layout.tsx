import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import MotionPreferenceInit from "@/components/MotionPreferenceInit";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "ArcadeX - vários jogos, um só universo competitivo",
  description:
    "ArcadeX é uma arena de jogos casuais com clássicos reinventados, ranking, conquistas e progressão em uma experiência arcade moderna.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "ArcadeX",
    description: "Varios jogos, um so universo competitivo.",
    images: ["/assets/brand/arcadex-mark.svg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-body antialiased">
        <MotionPreferenceInit />
        {children}
      </body>
    </html>
  );
}
