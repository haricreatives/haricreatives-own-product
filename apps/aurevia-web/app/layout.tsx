import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { PlaceMotion } from "@/components/home/place-motion";
import { ScreenScroll } from "@/components/home/screen-scroll";
import { MotionProvider } from "@/components/motion/motion-provider";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "Aurevia Estates",
    template: "%s · Aurevia Estates",
  },
  description:
    "A cinematic portfolio concept for Aurevia Estates, a fictional premium real-estate developer. Illustrative architecture, not live listings.",
  openGraph: {
    title: "Aurevia Estates",
    description:
      "A fictional premium developer concept. Thoughtful architecture, considered communities, and spaces designed around the way people live.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <MotionProvider>
          <a className="skip-link" href="#content">
            Skip to content
          </a>
          <ScrollProgress />
          <PlaceMotion />
          <ScreenScroll />
          <SiteHeader />
          <main id="content">{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
