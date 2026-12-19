"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";

type ImageRevealProps = {
  children: React.ReactNode;
  className?: string;
};

export function ImageReveal({ children, className }: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tween = gsap.from(node, {
      scale: motionTokens.distance.imageScale,
      duration: motionTokens.duration.cinematic,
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
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
