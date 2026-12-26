"use client";

import { useEffect, useRef } from "react";
import { DOUGH_NOW } from "@/components/dough/use-dough";
import { filmOn } from "@/lib/motion";
import { arrive } from "@/lib/travel";
import { Veil } from "./veil";

/** The one veil on the page. Null without the film. */
export const stage: { veil: Veil | null } = { veil: null };

/** Lays the veil over the page, and lets it cover every jump to another part. */
export function Stage() {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filmOn()) return;
    const canvas = document.createElement("canvas");
    canvas.className = "veil";
    canvas.hidden = true;
    holder.current!.append(canvas);
    let veil: Veil;
    try {
      veil = new Veil(canvas);
    } catch {
      // No pictures over the page: then the page simply follows itself.
      document.documentElement.dataset.film = "off";
      canvas.remove();
      return;
    }
    stage.veil = veil;
    const later = setTimeout(() => veil.prepare(), 1200);

    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const to = link && document.getElementById(link.hash.slice(1));
      if (!to || link.classList.contains("skip") || !veil.ready) return;
      // Something nearby is quicker to scroll to.
      if (Math.abs(to.getBoundingClientRect().top) < innerHeight * 1.2) return;
      e.preventDefault();
      dispatchEvent(new Event(DOUGH_NOW));
      veil.play("blind", () => {
        history.pushState(null, "", link.hash);
        to.scrollIntoView({ behavior: "instant", block: "start" });
        to.tabIndex = -1;
        to.focus({ preventScroll: true });
        arrive();
      });
    };
    document.addEventListener("click", click);
    return () => {
      clearTimeout(later);
      document.removeEventListener("click", click);
      veil.destroy();
      canvas.remove();
      stage.veil = null;
    };
  }, []);

  return <div ref={holder} aria-hidden />;
}
