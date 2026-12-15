import type { NextConfig } from "next";

// Addresses from the WordPress site, and the section that now answers them.
const MOVED: Record<string, string[]> = {
  menu: ["/all-menus", "/menu", "/menu/:dish", "/menu-category/:name", "/dietary/:diet"],
  story: ["/about", "/our-story", "/our-story/:page", "/our-values", "/our-food"],
  garden: ["/gallery"],
  "whats-on": ["/whats-on", "/chess-day", "/fun-bahasa-indonesia-class"],
  visit: ["/contact", "/partner-with-us"],
};

const nextConfig: NextConfig = {
  images: {
    // Photos are resized ahead of time by scripts/images.mjs, so Vercel's image quota is never used.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return Object.entries(MOVED).flatMap(([id, sources]) => sources.map((source) => ({ source, destination: `/#${id}`, permanent: true })));
  },
  async headers() {
    return [{ source: "/img/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }] }];
  },
};

export default nextConfig;
