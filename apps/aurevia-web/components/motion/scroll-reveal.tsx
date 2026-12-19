"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";

type ScrollRevealProps = {
  children: React.ReactNode;
  className?: string;
  y?: number;
  delay?: number;
  duration?: number;
};

export function ScrollReveal({
  children,
  className,
  y = motionTokens.distance.content,
  delay = 0,
  duration = motionTokens.duration.reveal,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tween = gsap.from(node, {
      y,
      autoAlpha: 0,
      delay,
      duration,
      ease: motionTokens.ease.out,
      scrollTrigger: {
        trigger: node,
        start: motionTokens.scroll.start,
        once: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, duration, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
