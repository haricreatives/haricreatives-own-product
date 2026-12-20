import Link from "next/link";
import { navItems, site } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="wordmark">
            HARI.
            <span>CREATIVES</span>
          </p>
          <p>{site.tagline}</p>
          <p>
            <a href={site.url}>{site.domain}</a>
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <Link href="/privacy">Privacy</Link>
        </nav>
        <div>
          <p>Have a project in mind?</p>
          <Link className="btn btn-primary" href="/contact">
            Start a Project
          </Link>
        </div>
      </div>
      <div className="wrap footer-wordmark" aria-hidden="true">
        HARI CREATIVES
      </div>
      <div className="wrap footer-base">
        <p>© {new Date().getFullYear()} HARI CREATIVES. All rights reserved.</p>
        <p>Concept demos are fictional studies, not client work.</p>
      </div>
    </footer>
  );
}
