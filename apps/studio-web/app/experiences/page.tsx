import type { Metadata } from "next";
import { ExperienceGrid } from "@/components/experiences/experience-grid";

export const metadata: Metadata = {
  title: "Experiences",
  description: "Ten industry website concepts by HARI CREATIVES. Fictional studies, not client projects.",
  alternates: { canonical: "/experiences" },
};

export default function ExperiencesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Explore by industry</p>
          <h1>10 Website Experiences</h1>
          <p>
            These are concept demos that show how different businesses could present themselves online. They are not
            completed client projects.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <ExperienceGrid />
        </div>
      </section>
    </>
  );
}
