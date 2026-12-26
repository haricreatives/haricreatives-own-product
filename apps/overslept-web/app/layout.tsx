import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import { Stage } from "@/components/stage/stage";
import "./globals.css";

// Bagel Fat One, its Latin letters only. From Google it comes with 94 files for
// Korean, and the browser weighs every one of them each time it lays out a line.
const dough = localFont({
  src: "./fonts/bagel-fat-one-latin.woff2",
  weight: "400",
  variable: "--font-dough",
});

const text = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-text",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3003"),
  title: {
    default: "Overslept, a late bakery",
    template: "%s | Overslept",
  },
  description:
    "Overslept is a fictional bakery for people who don't get up early. The dough sleeps all night, the doors open at eleven. A HARICREATIVES portfolio concept, not a real shop.",
};

export const viewport: Viewport = { themeColor: "#7ba4fb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dough.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        {/* Decided before the first paint: does the page move, or does it hold still? */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.film=matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on"`,
          }}
        />
        {children}
        <Stage />
      </body>
    </html>
  );
}
