"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";

type TextRevealProps = {
  lines: string[];
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  immediate?: boolean;
};

export function TextReveal({ lines, className, as: Tag = "h2", immediate = false }: TextRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = node.querySelectorAll<HTMLElement>("[data-line-inner]");
    const tween = gsap.from(targets, {
      yPercent: 110,
      duration: motionTokens.duration.reveal,
      stagger: motionTokens.stagger.group,
      ease: motionTokens.ease.out,
      scrollTrigger: immediate
        ? undefined
        : {
            trigger: node,
            start: motionTokens.scroll.start,
            once: true,
          },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [immediate, lines]);

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line) => (
        <span className="motion-line" key={line}>
          <span data-line-inner>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
