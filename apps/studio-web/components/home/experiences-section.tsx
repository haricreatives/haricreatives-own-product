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
              <RevealHeading as="h2" id="experiences-heading" text="Ten worlds. One studio." />
            </div>
            <p>
              Each card is a different business with its own identity, colour and voice — and one of them is already
              live. Hover to see what&apos;s inside, then see if you&apos;d guess they came from the same hands.
            </p>
          </div>
        </Reveal>
        <ScrollFill className="experience-statement" text="Pick an industry. Watch it become a brand." />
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
