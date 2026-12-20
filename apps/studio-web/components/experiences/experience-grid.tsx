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
    gsap.set(cards, { y: 28, scale: 0.94, autoAlpha: 0 });

    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top 82%",
      once: true,
      onEnter: () =>
        gsap.to(cards, {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.55,
          ease: "power3.out",
          stagger: { each: 0.06, from: "center", grid: "auto" },
          overwrite: true,
        }),
    });

    return () => {
      trigger.kill();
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
