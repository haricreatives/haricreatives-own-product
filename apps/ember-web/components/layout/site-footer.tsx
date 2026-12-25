import Link from "next/link";
import { brand, nav } from "@/data/ember";

export function SiteFooter() {
  return (
    <footer className="site-footer pal-grove" data-pal="grove">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <p className="footer-mark">{brand.mark}</p>
            <p className="footer-tag">{brand.tagline}</p>
            <p className="footer-desc">
              A short, live-fire menu that changes with the season and the mood of the flame.
            </p>
          </div>

          <div className="footer-col">
            <h3>Hours</h3>
            <ul className="footer-hours">
              {brand.hours.map((row) => (
                <li key={row.day}>
                  <span>{row.day}</span>
                  <span>{row.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <ul className="footer-links">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          {brand.name}
        </div>

        <div className="footer-base">
          <p>
            Ember &amp; Oak is a fictional restaurant concept — a portfolio study by{" "}
            <a href={brand.hubUrl} target="_blank" rel="noreferrer">
              HARICREATIVES
            </a>
            . Not a real venue; nothing on this page is bookable.
          </p>
          <p>© {new Date().getFullYear()} HARICREATIVES · Concept demo</p>
        </div>
      </div>
    </footer>
  );
}
