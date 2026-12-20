import Link from "next/link";
import { ExperienceGrid } from "@/components/experiences/experience-grid";
import { Reveal } from "@/components/motion/reveal";
import { RevealHeading } from "@/components/motion/reveal-heading";
import { ScrollFill } from "@/components/motion/scroll-fill";

export function ExperiencesSection() {
  return (
    <section className="section section--full" id="experiences" aria-labelledby="experiences-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-head split">
            <div>
              <p className="eyebrow">Explore by industry</p>
              <RevealHeading as="h2" id="experiences-heading" text="10 Website Experiences" />
            </div>
            <p>
              Explore fully designed website concepts that demonstrate how I can bring different business ideas to
              life. Each one is a fictional study, labelled clearly.
            </p>
          </div>
        </Reveal>
        <ScrollFill className="experience-statement" text="Ten industries. Ten identities. One studio." />
        <ExperienceGrid />
        <p style={{ marginTop: "1.5rem" }}>
          <Link className="btn btn-ghost" href="/experiences">
            View all experiences
          </Link>
        </p>
      </div>
    </section>
  );
}
