"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand, nav } from "@/data/ember";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // On The Room itself the reserve button would only point at this page.
  const reserving = usePathname() === "/room";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <Link className="wordmark" href="/" onClick={() => setOpen(false)}>
          <span className="wordmark-name">{brand.name}</span>
          <span className="wordmark-sub">{brand.kitchen}</span>
        </Link>

        <nav className="header-nav" aria-label="Primary">
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        {reserving ? null : (
          <Link className="header-cta" href="/room">
            Reserve a table
          </Link>
        )}

        <button
          type="button"
          className="header-burger"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>

      {open ? (
        <div className="mobile-menu" data-lenis-prevent>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          {reserving ? null : (
            <Link className="mobile-cta" href="/room" onClick={() => setOpen(false)}>
              Reserve a table
            </Link>
          )}
        </div>
      ) : null}
    </header>
  );
}
