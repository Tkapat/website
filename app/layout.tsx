import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteNav from "./components/SiteNav";
import SiteBrand from "./components/SiteBrand";
import SiteBackground from "./components/SiteBackground";
import CursorGlow from "./components/CursorGlow";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://tkapat.tech";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tirthadeep Kapat",
    template: "%s — Tirthadeep Kapat",
  },
  description:
    "Portfolio of Tirthadeep Kapat — computer science student, software developer, space technology enthusiast and hyper-realistic sketch artist.",
  keywords: [
    "Tirthadeep Kapat",
    "Radio telescopes",
    "hyper-realistic sketches",
    "palmPC",
    "Radscope",
    "infinityx",
    "portfolio",
    "computer science",
    "space technology",
    "software developer",
  ],
  authors: [{ name: "Tirthadeep Kapat", url: siteUrl }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Tirthadeep Kapat",
    title: "Tirthadeep Kapat",
    description:
      "Computer science, space technology and hyper-realistic sketches — the portfolio of Tirthadeep Kapat.",
    images: [{ url: "/projects/palmpc/cover.svg", width: 1600, height: 900, alt: "infinityx" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tirthadeep Kapat",
    description:
      "Computer science, space technology and hyper-realistic sketches — the portfolio of Tirthadeep Kapat.",
    images: ["/projects/palmpc/cover.svg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} overflow-x-hidden antialiased`}
      >
        <SiteBackground />
        <SiteBrand />
        {children}
        <SiteNav />
        <CursorGlow />
      </body>
    </html>
  );
}
