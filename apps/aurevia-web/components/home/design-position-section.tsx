"use client";

import gsap from "gsap";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";

const principles = [
  {
    index: "01",
    label: "Nature",
    title: "Light first",
    text: "A plan should know where the sun is before it knows the stone.",
  },
  {
    index: "02",
    label: "Form",
    title: "Quiet structure",
    text: "Architecture can be confident without raising its voice.",
  },
  {
    index: "03",
    label: "Living",
    title: "Daily rooms",
    text: "Kitchens, thresholds, and shade matter more than a single view.",
  },
  {
    index: "04",
    label: "Land",
    title: "Honest land",
    text: "A site is described as it is pictured, not as a promise of yield.",
  },
];

export function DesignPositionSection() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const scope = root.current;
    if (!scope) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: motionTokens.ease.out },
        scrollTrigger: { trigger: scope, start: motionTokens.scroll.start, once: true },
      });

      timeline.from("[data-design-kicker]", { autoAlpha: 0, y: 12, duration: 0.6 }, 0);
      timeline.from("[data-design-title] [data-line-inner]", { yPercent: 110, duration: 0.8, stagger: 0.12 }, 0.12);
      timeline.from("[data-design-lede]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.32);
      timeline.from("[data-design-frame]", { autoAlpha: 0, y: 16, duration: 0.85 }, 0.18);
      timeline.from("[data-design-point]", { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.1 }, 0.36);
    }, scope);

    return () => context.revert();
  }, []);

  return (
    <section className="design-position screen" data-screen id="philosophy" ref={root}>
      <div className="design-layout">
        <div className="design-intro">
          <p className="editorial-eyebrow" data-design-kicker>
            <span>Design position / 04</span>
          </p>
          <h2 className="editorial-heading" data-design-title>
            <span className="design-line">
              <span data-line-inner>
                A way of making <span className="editorial-heading-accent">places.</span>
              </span>
            </span>
          </h2>
          <p className="editorial-intro" data-design-lede>
            Our approach is simple — thoughtful design, a deep respect for the land, and spaces that feel naturally
            right.
          </p>
        </div>
        <figure className="design-figure">
          <span className="design-offset" aria-hidden="true" />
          <div className="design-frame" data-design-frame>
            <div className="design-zoom" data-design-zoom>
              <div className="depth-zoom">
                <Image
                  src="/aurevia/design-position.jpg?v=4"
                  alt="Stone and glass residence beside a still pool, with a tree, warm timber, and hills beyond."
                  fill
                  quality={100}
                  unoptimized
                  sizes="(min-width: 900px) 46vw, 100vw"
                  className="design-photo"
                />
              </div>
            </div>
          </div>
        </figure>
        <div className="design-principles">
          {principles.map((principle) => (
            <article className="design-point" data-design-point key={principle.index}>
              <p className="editorial-card-label">
                {principle.index}
                <span> / {principle.label}</span>
              </p>
              <h3 className="editorial-card-title">{principle.title}</h3>
              <p className="editorial-card-description">{principle.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
