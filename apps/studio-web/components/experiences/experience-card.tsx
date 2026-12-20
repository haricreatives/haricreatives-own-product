"use client";

import type { CSSProperties } from "react";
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
      className={`experience-card${live ? " is-live" : ""}${experience.tile === "wide" ? " is-wide" : ""}`}
      href={experience.href}
      onPointerMove={onPointerMove}
      style={{ "--accent": experience.accent } as CSSProperties}
      data-exp
    >
      <div className="xp-media">
        <Image
          src={experience.image}
          alt={experience.imageAlt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 40vw"
        />
      </div>

      {live ? (
        <span className="status-chip is-live">
          <i aria-hidden="true" />
          Live concept
        </span>
      ) : (
        <span className="status-chip">Coming soon</span>
      )}

      <div className="xp-overlay">
        <span className="xp-num" aria-hidden="true">
          {experience.number}
        </span>
        <h3>{experience.name}</h3>
        <p className="xp-label">{experience.description}</p>
        <div className="xp-reveal">
          <p className="xp-teaser">{experience.teaser}</p>
          <span className="xp-cta">
            {live ? "Explore live demo" : "Open experience"} <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
