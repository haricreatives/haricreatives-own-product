"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Experience } from "@/types/experience";

export function ExperienceCard({ experience }: { experience: Experience }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const live = experience.status === "live";

  const onPointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <Link
      ref={ref}
      className={`experience-card${live ? " is-live" : ""}`}
      href={experience.href}
      onPointerMove={onPointerMove}
      data-exp
    >
      <div className="experience-media">
        <Image
          src={experience.image}
          alt={experience.imageAlt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 20vw"
        />
        <img className="experience-icon" src={experience.icon} alt="" />
        {live ? (
          <span className="status-chip is-live">
            <i aria-hidden="true" />
            Live concept
          </span>
        ) : (
          <span className="status-chip">Coming soon</span>
        )}
      </div>
      <div className="experience-body">
        <span className="experience-index" aria-hidden="true">
          {experience.number}
        </span>
        <small>{experience.number}</small>
        <h3>{experience.name}</h3>
        <p>{experience.description}</p>
        <span className="experience-cta">
          {live ? "Explore live demo" : "Explore Experience"} <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
}
