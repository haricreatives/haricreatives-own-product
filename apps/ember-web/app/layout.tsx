import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { StickyReserve } from "@/components/layout/sticky-reserve";
import { Intro } from "@/components/motion/intro";
import { Motion } from "@/components/motion/motion";
import { PaletteSync } from "@/components/motion/palette-sync";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3002"),
  title: {
    default: "Ember & Oak · Wood-Fired Kitchen",
    template: "%s · Ember & Oak",
  },
  description:
    "Ember & Oak — a cinematic concept for a fictional wood-fired restaurant. Live-fire cooking, a short seasonal menu and a warm room. A HARICREATIVES portfolio study, not a real venue.",
  openGraph: {
    title: "Ember & Oak · Wood-Fired Kitchen",
    description:
      "A fictional live-fire restaurant concept by HARICREATIVES. Oak smoke, a short menu, a warm room.",
    type: "website",
    images: [{ url: "/images/fire-statement.jpg", width: 2000, height: 1333 }],
  },
};

// Adds the `motion` class before first paint when motion is allowed, so
// reveal targets are hidden immediately (no flash) and then animate in. Under
// reduced motion the class is never added and all content stays visible.
const motionGate = `(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion');}}catch(e){}})();`;

// Adds the `tv` class before first paint on a television's browser, which has
// no other tell: it reports the size of a desk monitor. See `html.tv` in
// globals.css. The names cover Samsung, LG, Sony, Philips, Panasonic and Sharp
// sets, Fire TV, Google TV, Chromecast and Roku.
const tvGate = `(function(){if(/smart-?tv|\\btv\\b|tizen|web0s|webos|netcast|hbbtv|googletv|bravia|philipstv|viera|aquos|crkey|roku|\\bAFT[A-Z0-9]+/i.test(navigator.userAgent)&&!/mobile/i.test(navigator.userAgent)){document.documentElement.classList.add('tv');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionGate + tvGate }} />
      </head>
      <body>
        <Motion />
        <PaletteSync />
        <Intro />
        <ScrollProgress />
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <main id="content">{children}</main>
        <SiteFooter />
        <StickyReserve />
      </body>
    </html>
  );
}
