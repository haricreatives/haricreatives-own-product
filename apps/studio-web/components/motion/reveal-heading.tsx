"use client";

import { useEffect, useRef } from "react";
import { gsap, SplitText, registerGsap, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  text: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
};

/**
 * A heading whose lines rise out of masked rows when it scrolls into view —
 * the stacked, line-by-line reveal. Static text under reduced motion.
 */
export function RevealHeading({ text, as = "h2", id, className }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const split = new SplitText(el, { type: "lines", mask: "lines", linesClass: "reveal-line" });
    gsap.set(split.lines, { yPercent: 115 });

    const tween = gsap.to(split.lines, {
      yPercent: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      split.revert();
    };
  }, [text]);

  const Tag = as;
  return (
    <Tag ref={ref} id={id} className={className}>
      {text}
    </Tag>
  );
}
