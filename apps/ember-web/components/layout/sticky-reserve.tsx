"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Persistent reservation path — the booking CTA every great restaurant site
 * keeps one tap away. Appears once the hero is scrolled past and hides again
 * over the reservation section and footer, so it never covers its own target.
 * A full-screen stage marked [data-quiet-cta] keeps it away for as long.
 * Discrete show/hide driven by one IntersectionObserver (no per-frame work).
 */
export function StickyReserve() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  // Re-observe on every route: a client navigation swaps the page's sections.
  useEffect(() => {
    setVisible(false);
    const heroes = Array.from(document.querySelectorAll(".hero, [data-quiet-cta]"));
    const reserve = document.querySelector("#reserve");
    const footer = document.querySelector(".site-footer");
    const watched = [...heroes, reserve, footer].filter(Boolean) as Element[];
    if (watched.length === 0) return;

    // Track which of hero / reserve / footer are currently on screen.
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onScreen.add(entry.target);
          else onScreen.delete(entry.target);
        }
        const heroVisible = heroes.some((hero) => onScreen.has(hero));
        const targetVisible = (reserve ? onScreen.has(reserve) : false) || (footer ? onScreen.has(footer) : false);
        setVisible(!heroVisible && !targetVisible);
      },
      { threshold: 0.15 },
    );

    watched.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // The Room is where this button leads, so it has nothing to offer there.
  if (pathname === "/room") return null;

  return (
    <Link
      className={`sticky-reserve${visible ? " is-visible" : ""}`}
      href="/room"
      tabIndex={visible ? 0 : -1}
    >
      Reserve a table
    </Link>
  );
}
