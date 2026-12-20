"use client";

import { useEffect, useRef } from "react";
import { gsap, SplitText, registerGsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * An editorial statement whose words fill from dim to full as it scrolls through
 * the viewport (one scrubbed timeline, word by word). Static under reduced motion.
 */
export function ScrollFill({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const split = new SplitText(el, { type: "words" });
    gsap.set(split.words, { opacity: 0.16 });

    const tween = gsap.to(split.words, {
      opacity: 1,
      ease: "none",
      stagger: 0.4,
      scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 62%", scrub: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      split.revert();
    };
  }, [text]);

  return (
    <p ref={ref} className={`scroll-fill ${className}`.trim()}>
      {text}
    </p>
  );
}
