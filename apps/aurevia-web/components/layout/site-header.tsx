"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { MotionLink } from "@/components/motion/motion-link";
import { motionTokens } from "@/components/motion/motion-config";
import { navigation } from "@/data/navigation";
import { projects } from "@/data/projects";
import { searchSite, type SearchEntry } from "@/data/search";

const panelEase = motionTokens.ease.ui;

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [away, setAway] = useState(false);
  const [peek, setPeek] = useState(false);
  const projectsRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const menuId = useId();
  const projectsId = useId();

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const next = window.scrollY > 24;
        setScrolled((current) => (current === next ? current : next));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;

    let frame = 0;
    const pointerY = { current: window.innerHeight };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const anchor = document.querySelector("main [data-screen]");
        const left = anchor ? anchor.getBoundingClientRect().bottom < 72 : false;
        setAway((current) => (current === left ? current : left));
        if (left) {
          const near = pointerY.current <= 132;
          setPeek((current) => (current === near ? current : near));
        }
      });
    };
    const onMove = (event: PointerEvent) => {
      pointerY.current = event.clientY;
      const header = headerRef.current;
      const overHeader = header?.contains(event.target as Node) ?? false;
      const near = event.clientY <= 132 || overHeader;
      setPeek((current) => (current === near ? current : near));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, searchOpen]);

  useEffect(() => {
    setOpen(false);
    setProjectsOpen(false);
    setSearchOpen(false);
    setQuery("");
  }, [pathname]);

  useEffect(() => {
    if (!projectsOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!projectsRef.current?.contains(event.target as Node)) setProjectsOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProjectsOpen(false);
        projectsRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [projectsOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!open) return;
    const first = document.getElementById(menuId)?.querySelector<HTMLElement>("a, button, input");
    first?.focus();
  }, [open, menuId]);

  const results = searchSite(query);
  const projectsCurrent = pathname.startsWith("/projects");

  const revealed = peek || open || searchOpen || projectsOpen;

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}${away && !revealed ? " is-away" : ""}`}
      data-site-nav
      onFocusCapture={() => setPeek(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPeek(false);
      }}
    >
      <div className="nav-shell">
        <Link href="/" className="brand" aria-label="Aurevia Estates home">
          <span className="brand-mark" aria-hidden>
            A
          </span>
          <span className="brand-name">
            <strong>AUREVIA</strong>
            <span>ESTATES</span>
          </span>
        </Link>
        <span className="nav-rule nav-rule-brand" aria-hidden />
        <p className="nav-tagline">Premium real estate developers</p>
        <nav className="desktop-nav" aria-label="Primary">
          {navigation.map((item) =>
            item.href === "/projects" ? (
              <div
                className="nav-item"
                key={item.href}
                ref={projectsRef}
                onMouseEnter={() => setProjectsOpen(true)}
                onMouseLeave={() => setProjectsOpen(false)}
              >
                <button
                  type="button"
                  className={projectsCurrent ? "is-active" : undefined}
                  aria-expanded={projectsOpen}
                  aria-controls={projectsId}
                  aria-current={projectsCurrent ? "page" : undefined}
                  onClick={(event) => {
                    if (event.detail === 0) setProjectsOpen((value) => !value);
                    else setProjectsOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setProjectsOpen(true);
                      window.requestAnimationFrame(() => {
                        document.getElementById(projectsId)?.querySelector<HTMLAnchorElement>("a")?.focus();
                      });
                    }
                  }}
                >
                  Projects
                  <ChevronDown size={14} aria-hidden />
                </button>
                <AnimatePresence>
                  {projectsOpen ? (
                    <motion.div
                      id={projectsId}
                      className="projects-menu"
                      role="presentation"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: motionTokens.duration.micro, ease: panelEase }}
                    >
                      <div className="projects-menu-card" role="menu">
                        {projects.map((project) => (
                          <Link key={project.slug} href={`/projects/${project.slug}`} role="menuitem">
                            <small>{project.category}</small>
                            {project.name}
                          </Link>
                        ))}
                        <Link href="/projects" role="menuitem">
                          <small>Index</small>
                          All concepts
                        </Link>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            ) : (
              <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <span className="nav-rule nav-rule-end" aria-hidden />
        <button
          className="icon-button nav-search"
          type="button"
          aria-expanded={searchOpen}
          aria-controls={searchId}
          onClick={() => {
            setOpen(false);
            setSearchOpen((value) => !value);
          }}
        >
          <Search size={18} aria-hidden />
          <span className="sr-only">{searchOpen ? "Close search" : "Search Aurevia"}</span>
        </button>
        <MotionLink className="nav-enquire" href="/enquire">
          Enquire Now
          <ArrowUpRight size={16} aria-hidden />
        </MotionLink>
        <button
          ref={menuButtonRef}
          className="menu-button"
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => {
            setSearchOpen(false);
            setOpen((value) => !value);
          }}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      <AnimatePresence>
        {searchOpen ? (
          <motion.div
            className="search-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionTokens.duration.micro }}
          >
            <button className="search-backdrop" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)} />
            <motion.div
              id={searchId}
              className="search-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Search Aurevia"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: motionTokens.duration.ui, ease: panelEase }}
            >
              <label className="sr-only" htmlFor={`${searchId}-input`}>
                Search pages and concepts
              </label>
              <input
                id={`${searchId}-input`}
                ref={searchInputRef}
                value={query}
                placeholder="Search pages and concepts"
                onChange={(event) => setQuery(event.target.value)}
              />
              <SearchResults query={query} results={results} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id={menuId}
            className="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionTokens.duration.ui, ease: panelEase }}
          >
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
            <div className="mobile-concepts">
              {projects.map((project) => (
                <Link key={project.slug} href={`/projects/${project.slug}`}>
                  {project.name}
                </Link>
              ))}
            </div>
            <Link className="nav-enquire" href="/enquire">
              Enquire Now <ArrowUpRight size={16} aria-hidden />
            </Link>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function SearchResults({ query, results }: { query: string; results: SearchEntry[] }) {
  if (!query.trim()) {
    return <p className="search-hint">Search pages, concepts, and notes.</p>;
  }
  if (results.length === 0) {
    return <p className="search-hint">Nothing on this site matches that.</p>;
  }
  return (
    <ul>
      {results.map((entry) => (
        <li key={entry.href}>
          <Link href={entry.href}>
            <small>{entry.kind}</small>
            {entry.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
