"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const PALETTES = ["grove", "cellar", "hearth", "slate"] as const;
const CLASSES = PALETTES.map((p) => `pal-${p}`);

/**
 * Drives the fixed chrome (header, scroll progress, sticky reserve) to match
 * the colour world of whichever chapter is currently at the top of the
 * viewport. Discrete activation: one IntersectionObserver over the [data-pal]
 * sections, updating the <html> palette class only when the active world
 * changes. Sections set their own palette directly, so this is purely for the
 * overlaid chrome.
 */
export function PaletteSync() {
  // Re-observe on every route: a client navigation swaps the page's sections.
  const pathname = usePathname();
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-pal]"));
    if (sections.length === 0) return;
    const root = document.documentElement;
    let current = "";

    const apply = (pal: string | undefined) => {
      if (!pal || pal === current) return;
      current = pal;
      root.classList.remove(...CLASSES);
      root.classList.add(`pal-${pal}`);
    };

    // A thin activation band just below the header; the section crossing it wins.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) apply((entry.target as HTMLElement).dataset.pal);
        }
      },
      { rootMargin: "-8% 0px -82% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    apply(sections[0]?.dataset.pal);

    return () => {
      observer.disconnect();
      root.classList.remove(...CLASSES);
    };
  }, [pathname]);

  return null;
}
