import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MotionSettings } from "@/components/MotionSettings";
import { doorPath } from "@/lib/shape";
import { CAFE, SITE_URL } from "@/lib/site";

const gordita = localFont({
  src: [
    { path: "./fonts/gordita-regular.woff2", weight: "400" },
    { path: "./fonts/gordita-medium.woff2", weight: "500" },
    { path: "./fonts/gordita-bold.woff2", weight: "700" },
  ],
  variable: "--font-gordita",
  display: "swap",
});

// The picture in link previews has to load from wherever this build is served, even before the domain moves.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const sharePicture = `${host ? `https://${host}` : SITE_URL}/img/evening-bamboo.webp`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Clear Cafe, Ubud: fresh, delicious, healthy food",
  description: "Vegetarian, vegan, raw and pescatarian food in a garden cafe in the heart of Ubud, Bali. Open daily 8:00 to 23:00 on Jl. Hanoman.",
  alternates: { canonical: "/" },
  openGraph: { siteName: "Clear Cafe", locale: "en", type: "website", images: [{ url: sharePicture, width: 800, height: 600 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fbfaf5" };

const restaurant = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: CAFE.name,
  url: SITE_URL,
  image: `${SITE_URL}/img/evening-bamboo.webp`,
  telephone: CAFE.phone,
  email: CAFE.email,
  servesCuisine: ["Vegetarian", "Vegan", "Indonesian", "Seafood"],
  hasMenu: `${SITE_URL}/#menu`,
  address: { "@type": "PostalAddress", streetAddress: "Jl. Hanoman No. 8", addressLocality: "Ubud", addressRegion: "Bali", postalCode: "80571", addressCountry: "ID" },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "08:00",
    closes: "23:00",
  },
  sameAs: [CAFE.instagram, CAFE.facebook, CAFE.tiktok],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={gordita.variable} data-scroll-behavior="smooth">
      <body>
        <a href="#content" className="sr-only z-50 rounded-lg bg-magenta font-medium text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-5 focus:py-3">
          Skip to content
        </a>
        <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
          <clipPath id="door-ring" clipPathUnits="objectBoundingBox">
            <path d={doorPath({ ratio: 0.64, slant: 0.2, radius: 0.045 })} />
          </clipPath>
        </svg>
        <MotionSettings>
          <Header />
          <main id="content">{children}</main>
          <Footer />
        </MotionSettings>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurant) }} />
      </body>
    </html>
  );
}
