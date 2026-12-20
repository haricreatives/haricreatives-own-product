"use client";

import { useEffect, useRef } from "react";
import { experiences } from "@/data/experiences";
import { ExperienceCard } from "@/components/experiences/experience-card";
import { gsap, ScrollTrigger, registerGsap, prefersReducedMotion } from "@/lib/gsap";

export function ExperienceGrid() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsap();
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const cards = gsap.utils.toArray<HTMLElement>("[data-exp]", root);
    gsap.set(cards, { y: 36, autoAlpha: 0 });

    const triggers = ScrollTrigger.batch(cards, {
      start: "top 90%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.09,
          overwrite: true,
        }),
    });

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      gsap.set(cards, { clearProps: "opacity,visibility,transform" });
    };
  }, []);

  return (
    <div className="experience-grid" ref={ref}>
      {experiences.map((experience) => (
        <ExperienceCard key={experience.slug} experience={experience} />
      ))}
    </div>
  );
}
