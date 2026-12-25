"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { INTRO_MS } from "@/components/motion/motion";
import { brand } from "@/data/ember";

/**
 * Cinematic opening curtain. Rendered on the server so it covers the hero from
 * first paint (no flash), shown only when motion is enabled (CSS gates it on
 * the `.motion` class). It plays its own short timeline and lifts away in time
 * with INTRO_MS, which the hero reveals are synced to.
 */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from(".intro-mark", { autoAlpha: 0, y: 24, duration: 0.7, ease: "power3.out" })
        .from(".intro-sub", { autoAlpha: 0, y: 12, duration: 0.6, ease: "power3.out" }, 0.2)
        .fromTo(".intro-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 0.25)
        .to(el, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, INTRO_MS / 1000 - 0.7)
        .set(el, { display: "none" });
    }, el);

    return () => ctx.revert();
  }, [isHome]);

  if (!isHome) return null;

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="intro-inner">
        <p className="intro-mark">{brand.name}</p>
        <p className="intro-sub">{brand.kitchen}</p>
        <span className="intro-rule" />
      </div>
    </div>
  );
}
