import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

// Cormorant Garamond (OFL), used by the old archived pages only. Served from the repo: fetching it from Google broke Vercel builds (Jan 2027).
const cormorant = localFont({
  variable: "--font-cormorant",
  src: [
    { path: "./fonts/cormorant-garamond-latin.woff2", weight: "300 600", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-italic.woff2", weight: "300 600", style: "italic" },
  ],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thomas Rackowe Cork — Product and Service Designer",
  description:
    "I’m a product and service designer who brings systems thinking to complex problems and turns understanding into clear direction.",
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icons/favicon-32x32.png",
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${geistMono.variable} ${cormorant.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        <main className="flex-1">{children}</main>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-BNE2CL8YBZ"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BNE2CL8YBZ');
          `}
        </Script>
      </body>
    </html>
  );
}
