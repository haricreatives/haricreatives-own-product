import { experiences } from "@/data/experiences";
import { ExperienceCard } from "@/components/experiences/experience-card";

export function ExperienceGrid() {
  return (
    <div className="experience-grid">
      {experiences.map((experience) => (
        <ExperienceCard key={experience.slug} experience={experience} />
      ))}
    </div>
  );
}
