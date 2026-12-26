"use client";

import { useNow } from "@/components/opening/use-now";
import { status } from "@/data/hours";
import { links } from "@/data/links";

export function SiteHeader() {
  const now = useNow();
  const s = now ? status(now) : null;
  return (
    <header className="site-header">
      <nav aria-label="Main">
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a className="site-status" href="#opening">
        {s ? (s.open ? "Open now" : s.next) : "Doors open at eleven"}
      </a>
    </header>
  );
}
