"use client";

import { useEffect, useState } from "react";
import { brand, nav } from "@/data/ember";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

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
        <a className="wordmark" href="#top" onClick={() => setOpen(false)}>
          <span className="wordmark-name">{brand.name}</span>
          <span className="wordmark-sub">{brand.kitchen}</span>
        </a>

        <nav className="header-nav" aria-label="Primary">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a className="header-cta" href="#reserve">
          Reserve a table
        </a>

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
        <div className="mobile-menu">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <a className="mobile-cta" href="#reserve" onClick={() => setOpen(false)}>
            Reserve a table
          </a>
        </div>
      ) : null}
    </header>
  );
}
