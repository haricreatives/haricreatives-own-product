"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

type FramedImageProps = {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes: string;
  parallax?: boolean;
  depth?: boolean;
};

export function FramedImage({ src, alt, className = "", priority = false, sizes, parallax = false, depth = false }: FramedImageProps) {
  const frame = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!parallax || !frame.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const roomy = window.matchMedia("(min-width: 1024px) and (min-height: 700px)").matches;
    if (reduce || !roomy) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.to("[data-parallax]", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: frame.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, frame);

    return () => context.revert();
  }, [parallax]);

  return (
    <div ref={frame} className={`frame ${className}`.trim()}>
      <div className="parallax-layer" data-parallax={parallax ? "" : undefined}>
        {depth ? (
          <div className="depth-zoom">
            <Image src={src} alt={alt} fill priority={priority} sizes={sizes} quality={100} unoptimized style={{ objectFit: "cover" }} />
          </div>
        ) : (
          <Image src={src} alt={alt} fill priority={priority} sizes={sizes} quality={100} unoptimized style={{ objectFit: "cover" }} />
        )}
      </div>
    </div>
  );
}
