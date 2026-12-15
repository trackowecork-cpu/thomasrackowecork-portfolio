import type { Metadata } from "next";
import AboutPage from "@/components/v2/AboutPage";

// Served at /about through next.config.ts (2026-12-15).
const TITLE = "About — Thomas Rackowe Cork";
const DESCRIPTION =
  "Product and service designer. From social anthropology and the contemporary art world to designing services and products.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: { type: "profile", url: "/about", siteName: "Thomas Rackowe Cork", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function Page() {
  return <AboutPage />;
}
