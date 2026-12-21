"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { navItems } from "@/data/site";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = [
        toggleRef.current,
        ...Array.from(panelRef.current.querySelectorAll<HTMLElement>("a, button")),
      ].filter((node): node is HTMLElement => Boolean(node));

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector("a")?.focus();

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="wrap header-inner">
          <div className="header-lead">
            <Link className="wordmark" href="/" aria-label="HARICREATIVES home">
              <Image
                className="wordmark-mark"
                src="/images/brand/hc-monogram.png"
                alt=""
                width={44}
                height={44}
                priority
              />
              <span className="wordmark-text">
                HARI<span>CREATIVES</span>
              </span>
            </Link>
            <nav className="nav-desktop" aria-label="Primary">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                  <span className="nav-label">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
          <div className="header-actions">
            <Link className="btn btn-ghost header-cta" href="/contact">
              Start a Project
              <span aria-hidden="true">↗</span>
            </Link>
            <ThemeToggle />
            <button
              ref={toggleRef}
              className="menu-toggle"
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>
      {open ? (
        <div ref={panelRef} className="mobile-panel" id={menuId}>
          <nav aria-label="Mobile">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
            <Link className="btn btn-primary" href="/contact">
              Start a Project
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  );
}
