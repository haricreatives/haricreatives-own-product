"use client";

import { useEffect, useRef } from "react";
import { experience } from "@/data/founder";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";

export function ExperienceTimeline() {
  const rootRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    registerGsap();
    const root = rootRef.current;
    const fill = fillRef.current;
    if (!root || !fill) return;

    const items = gsap.utils.toArray<HTMLElement>(".xp-item", root);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 72%", end: "bottom 82%", scrub: true },
        },
      );

      const triggers = items.map((item) =>
        ScrollTrigger.create({
          trigger: item,
          start: "top 80%",
          onEnter: () => item.classList.add("is-active"),
          onLeaveBack: () => item.classList.remove("is-active"),
        }),
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        triggers.forEach((trigger) => trigger.kill());
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="xp-timeline" ref={rootRef}>
      <span className="xp-line" aria-hidden="true" />
      <span className="xp-line-fill" aria-hidden="true" ref={fillRef} />
      <div className="xp-list">
        {experience.map((role) => (
          <article className="xp-item" key={`${role.company}-${role.period}`}>
            <span className="xp-node" aria-hidden="true" />
            <div className="xp-head">
              <h3>{role.role}</h3>
              <p className="xp-meta">
                <strong>{role.company}</strong> · {role.location}
              </p>
              <p className="xp-period">{role.period}</p>
            </div>
            <ul className="xp-points">
              {role.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
