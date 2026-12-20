import Image from "next/image";
import Link from "next/link";
import type { Experience } from "@/types/experience";

export function ExperienceCard({ experience }: { experience: Experience }) {
  return (
    <Link className="experience-card" href={experience.href}>
      <div className="experience-media">
        <Image
          src={experience.image}
          alt={experience.imageAlt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 20vw"
        />
        <img className="experience-icon" src={experience.icon} alt="" />
        {experience.status === "coming-soon" ? <span className="status-chip">Coming soon</span> : null}
        {experience.status === "live" ? <span className="status-chip">Live concept</span> : null}
      </div>
      <div className="experience-body">
        <small>{experience.number}</small>
        <h3>{experience.name}</h3>
        <p>{experience.description}</p>
        <span className="experience-cta">
          Explore Experience <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
}
