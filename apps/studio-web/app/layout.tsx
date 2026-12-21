import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Cursor } from "@/components/motion/cursor";
import { Preloader } from "@/components/motion/preloader";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { StructuredData } from "@/components/seo/structured-data";
import { founder } from "@/data/founder";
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

const TITLE = "HARICREATIVES | Digital Experiences & Full-Stack Development";
const DESCRIPTION =
  "HARICREATIVES — an independent creative studio by Hari (Manikandan Durairaj). Premium website design, digital experiences and full-stack development for businesses worldwide.";
const OG_IMAGE = "/images/hero/hero-tree-glow.webp";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: TITLE,
    template: "%s · HARICREATIVES",
  },
  description: DESCRIPTION,
  applicationName: site.name,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "HARICREATIVES",
    "Hari Creatives",
    "Manikandan Durairaj",
    "web design studio",
    "website development",
    "full-stack developer",
    "Next.js developer",
    "React developer",
    "digital experiences",
    "creative studio",
    "portfolio",
  ],
  authors: [{ name: founder.name, url: founder.linkedin }],
  creator: founder.name,
  publisher: site.name,
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: OG_IMAGE,
        width: 1774,
        height: 887,
        alt: "HARICREATIVES — digital experiences and full-stack development",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  // Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in the environment to the token
  // Google Search Console gives you; when unset this is simply omitted.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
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
        <StructuredData />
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
