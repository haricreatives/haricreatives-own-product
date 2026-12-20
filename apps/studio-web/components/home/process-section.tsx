"use client";

import { useEffect, useRef } from "react";
import { processSteps } from "@/data/site";
import { RevealHeading } from "@/components/motion/reveal-heading";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";

export function ProcessSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    registerGsap();
    const root = rootRef.current;
    const fill = fillRef.current;
    if (!root || !fill) return;

    const cards = gsap.utils.toArray<HTMLElement>(".process-card", root);
    const mm = gsap.matchMedia();
    const ok = "(prefers-reduced-motion: no-preference)";

    // Horizontal connector draws left→right on desktop.
    mm.add(`${ok} and (min-width: 1024px)`, () => {
      const tween = gsap.fromTo(
        fill,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 72%", end: "bottom 78%", scrub: true },
        },
      );
      return () => tween.scrollTrigger?.kill();
    });

    // Vertical connector draws top→bottom on smaller screens.
    mm.add(`${ok} and (max-width: 1023px)`, () => {
      const tween = gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 82%", end: "bottom 85%", scrub: true },
        },
      );
      return () => tween.scrollTrigger?.kill();
    });

    // Steps light up as the line reaches them (both orientations).
    mm.add(ok, () => {
      const triggers = cards.map((card) =>
        ScrollTrigger.create({
          trigger: card,
          start: "top 78%",
          onEnter: () => card.classList.add("is-active"),
          onLeaveBack: () => card.classList.remove("is-active"),
        }),
      );
      return () => triggers.forEach((trigger) => trigger.kill());
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="section section--full" aria-labelledby="process-heading">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Process</p>
          <RevealHeading as="h2" id="process-heading" text="A clear path from first conversation to launch" />
        </div>
        <div className="process-timeline" ref={rootRef}>
          <span className="process-line" aria-hidden="true" />
          <span className="process-line-fill" aria-hidden="true" ref={fillRef} />
          <div className="process-grid">
            {processSteps.map((step) => (
              <article className="process-card" key={step.number}>
                <span className="process-node" aria-hidden="true" />
                <small>{step.number}</small>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
