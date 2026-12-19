"use client";

import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";

type ParallaxImageProps = {
  children: React.ReactNode;
  className?: string;
};

export function ParallaxImage({ children, className }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const node = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(max-width: 799px)").matches;
    if (!node || reduce || coarse) return;

    const tween = gsap.fromTo(
      node,
      { yPercent: 0 },
      {
        yPercent: motionTokens.distance.parallax,
        ease: "none",
        scrollTrigger: {
          trigger: node,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      },
    );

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
