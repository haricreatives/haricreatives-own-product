import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Cursor } from "@/components/motion/cursor";
import { Preloader } from "@/components/motion/preloader";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { site } from "@/data/site";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "HARI CREATIVES | Digital Experiences & Full-Stack Development",
    template: "%s · HARI CREATIVES",
  },
  description: "Explore premium website concepts, digital experiences and full-stack development by HARI CREATIVES.",
  openGraph: {
    title: "HARI CREATIVES | Digital Experiences & Full-Stack Development",
    description: "Explore premium website concepts, digital experiences and full-stack development by HARI CREATIVES.",
    url: site.url,
    siteName: site.name,
    type: "website",
    images: [{ url: "/images/hero/hero-architectural-arch.webp", width: 1760, height: 1620 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HARI CREATIVES | Digital Experiences & Full-Stack Development",
    description: "Explore premium website concepts, digital experiences and full-stack development by HARI CREATIVES.",
    images: ["/images/hero/hero-architectural-arch.webp"],
  },
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${playfair.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Preloader />
        <SmoothScroll />
        <Cursor />
        <div className="grain" aria-hidden="true" />
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <main id="content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
