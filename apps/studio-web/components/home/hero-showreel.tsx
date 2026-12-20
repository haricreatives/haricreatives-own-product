import Image from "next/image";
import { experiences } from "@/data/experiences";

/**
 * A continuously drifting strip of industry work thumbnails beneath the hero —
 * the "showreel" band. Decorative; the Experiences section carries the real links.
 */
export function HeroShowreel() {
  const items = [...experiences, ...experiences];
  return (
    <div className="showreel" aria-hidden="true">
      <div className="showreel-track">
        {items.map((experience, index) => (
          <span className="showreel-item" key={`${experience.slug}-${index}`}>
            <Image src={experience.image} alt="" width={176} height={110} sizes="176px" />
            <small>{experience.shortName}</small>
          </span>
        ))}
      </div>
    </div>
  );
}
