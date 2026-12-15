import type { NextConfig } from "next";

// LAUNCH SWITCH (2026-11-19): the v2 site is served at "/" through the rewrite below.
// To show the "under construction" landing again, delete the rewrite and the /v2 redirect:
// "/" then renders src/app/page.tsx (the landing) as before. The landing as it was live
// before launch is also kept on the branch "under-construction".
const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/v2" },
        // Each project's panel has its own address (2026-12-08). These four replace the old,
        // unlinked case study pages at the same addresses (kept on the branch archive/site-v1).
        { source: "/work/:slug(proximus-app|eshare|esim|arteia)", destination: "/v2/work/:slug" },
        // About page (2026-12-15). Replaces the old, unlinked about page at the same address.
        { source: "/about", destination: "/v2/about" },
      ],
    };
  },
  async redirects() {
    return [
      { source: "/v2",                    destination: "/",           permanent: false },
      { source: "/v2/work/:slug",          destination: "/work/:slug", permanent: false },
      { source: "/v2/about",              destination: "/about",      permanent: false },
      { source: "/direction-e",           destination: "/",           permanent: true },
      { source: "/direction-e/about",      destination: "/about",      permanent: true },
      { source: "/direction-e/work/:slug", destination: "/work/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
