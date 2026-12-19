import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Properties",
  description: "Illustrative residence types within the Aurevia concept. Not a live inventory.",
};

export default function PropertiesPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Properties</p>
        <h1 className="display">Residences, described as ideas</h1>
        <p className="prose">
          A live inventory would list homes, areas, and status. This concept does not have one. What follows are the
          three studies already shown as projects, so a visitor can move from a picture to a conversation without
          being told something is available.
        </p>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap insight-list">
          {projects.map((project) => (
            <article key={project.slug}>
              <p className="eyebrow">{project.category}</p>
              <h2>
                <Link href={`/projects/${project.slug}`}>{project.name}</Link>
              </h2>
              <p>{project.shortDescription}</p>
              <p className="muted">{project.locationLabel}. Concept only.</p>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
}
