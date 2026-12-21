import Image from "next/image";
import Link from "next/link";
import { footerLegal, navItems, site, socials } from "@/data/site";

const serviceTags = [
  { label: "Web Development", icon: "web" },
  { label: "Product Design", icon: "design" },
  { label: "Brand Experience", icon: "brand" },
  { label: "Creative Technology", icon: "tech" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-bg" aria-hidden="true" />

      <div className="footer-inner wrap">
        {/* ---- Top: brand + link columns ---- */}
        <div className="footer-top">
          <div className="footer-brand">
            <Image
              className="footer-logo"
              src="/images/brand/hc-primary.png"
              alt="HARICREATIVES"
              width={360}
              height={160}
              priority={false}
            />
            <p className="footer-tag">
              We don&apos;t just build websites.
              <br />
              <em>We create digital experiences.</em>
            </p>
            <span className="footer-tag-rule" aria-hidden="true" />
            <p className="footer-brand-desc">
              A creative technology studio crafting premium websites, web
              applications and digital products for businesses around the world.
            </p>
          </div>

          <nav className="footer-col" aria-label="Explore">
            <p className="footer-col-title">
              Explore
              <span className="footer-col-rule" aria-hidden="true" />
            </p>
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>

          <nav className="footer-col" aria-label="Legal">
            <p className="footer-col-title">
              Legal
              <span className="footer-col-rule" aria-hidden="true" />
            </p>
            {footerLegal.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="footer-col footer-build">
            <p className="footer-col-title">
              Let&apos;s Build
              <span className="footer-col-rule" aria-hidden="true" />
            </p>
            <p className="footer-build-copy">
              Have a project in mind?
              <br />
              Let&apos;s create something exceptional together.
            </p>
            <Link className="btn btn-primary footer-cta-btn" href="/contact">
              Start a Project
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {/* ---- Middle: follow + service tags ---- */}
        <div className="footer-mid">
          <div className="footer-follow">
            <span className="footer-mid-label">Follow Us</span>
            <div className="footer-socials">
              {socials.map((s) => (
                <a
                  key={s.label}
                  className="footer-social"
                  href={s.href}
                  aria-label={s.label}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <SocialIcon name={s.icon} />
                </a>
              ))}
            </div>
          </div>

          <ul className="footer-services">
            {serviceTags.map((s) => (
              <li key={s.label}>
                <span className="footer-service-ico" aria-hidden="true">
                  <ServiceIcon name={s.icon} />
                </span>
                {s.label}
              </li>
            ))}
          </ul>
        </div>

        {/* ---- Bottom: sparkle divider + legal line ---- */}
        <div className="footer-sparkle" aria-hidden="true">
          <span className="footer-sparkle-line" />
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12 0l1.8 8.2 8.2 3.8-8.2 1.8L12 24l-1.8-10.2L2 12l8.2-3.8z" />
          </svg>
          <span className="footer-sparkle-line" />
        </div>

        <div className="footer-base">
          <p>© {year} HARICREATIVES. All rights reserved.</p>
          <p>Industry concept demos on this site are fictional studies, not client work.</p>
        </div>
      </div>
    </footer>
  );
}

/* --- Inline brand glyphs (1.6px stroke / brand marks) --- */

function SocialIcon({ name }: { name: string }) {
  switch (name) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.8 0 0 .78 0 1.74v20.52C0 23.22.8 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.74V1.74C24 .78 23.2 0 22.22 0z" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
          <path d="M12 .5A11.5 11.5 0 00.5 12a11.5 11.5 0 007.86 10.92c.58.1.79-.25.79-.56v-1.96c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.3-.52-1.47.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 015.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.26 5.69.41.36.78 1.07.78 2.15v3.18c0 .31.2.67.8.56A11.5 11.5 0 0023.5 12 11.5 11.5 0 0012 .5z" />
        </svg>
      );
    default:
      return null;
  }
}

function ServiceIcon({ name }: { name: string }) {
  switch (name) {
    case "web":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M3 8h18M8 12l-2 2 2 2m8-4l2 2-2 2" />
        </svg>
      );
    case "design":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6.5" cy="6.5" r="2.5" />
          <circle cx="6.5" cy="17.5" r="2.5" />
          <path d="M8.3 8.3L20 20M8.3 15.7L20 4" />
        </svg>
      );
    case "brand":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
          <path d="M3.3 7L12 12l8.7-5M12 22V12" />
        </svg>
      );
    case "tech":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z" />
          <path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z" />
        </svg>
      );
    default:
      return null;
  }
}
