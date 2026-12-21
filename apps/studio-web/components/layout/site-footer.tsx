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
          <p>Concept demos are fictional studies, not client work.</p>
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
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 00.5 6.2 31 31 0 000 12a31 31 0 00.5 5.8 3 3 0 002.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 002.1-2.1A31 31 0 0024 12a31 31 0 00-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
          <path d="M18.9 1.5h3.6l-7.9 9 9.3 12.3h-7.3l-5.7-7.5-6.5 7.5H1.2l8.4-9.6L0.7 1.5H8.2l5.2 6.9 5.5-6.9zm-1.3 18.5h2L6.5 3.4h-2l13.1 16.6z" />
        </svg>
      );
    case "dribbble":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="10" />
          <path d="M8.5 2.8c4.5 5 6.8 10.8 7.6 18M21.8 9.5c-6.3-.9-12.9.6-17.9 4.6M3.3 8.2C9.3 8.6 15.9 7 20 2.9" />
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
