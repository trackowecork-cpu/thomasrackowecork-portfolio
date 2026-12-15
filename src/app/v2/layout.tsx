import type { Metadata } from "next";
import "./v2.css";
import SiteCursor from "@/components/v2/SiteCursor";

// The v2 site (Figma "Minimal-2026"). Its files live under /v2; next.config.ts serves it at "/".
const TITLE = "Thomas Rackowe Cork — Product and Service Designer";
const DESCRIPTION = "I’m a product and service designer who brings systems thinking to complex problems and turns understanding into a direction teams can act on.";

export const metadata: Metadata = {
  metadataBase: new URL("https://thomasrackowecork.com"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  // Link previews (LinkedIn, Slack, email). Each project's address sets its own, with its visual.
  openGraph: { type: "website", url: "/", siteName: "Thomas Rackowe Cork", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function V2Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* Dark only (Thomas, 2026-11-17): one theme, set before first paint. */}
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.dataset.theme="dark";' }} />
      <div className="v2" id="top">
        {children}
      </div>
      <SiteCursor />
    </>
  );
}
