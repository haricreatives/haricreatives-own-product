import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/data/projects";
import { mediaUrl } from "@/lib/media";

export const metadata: Metadata = {
  title: "Projects",
  description: "Three fictional Aurevia developments: Hills, Central, and Lakeside.",
};

export default function ProjectsPage() {
  return (
    <article className="scenes">
      <h1 className="sr-only">Places with a point of view</h1>
      {projects.map((project, index) => (
        <section className="scene" data-screen key={project.slug}>
          <img src={mediaUrl(project.image)} alt={project.imageAlt} />
          <div className="scene-caption">
            <p className="scene-kicker">
              {project.category}
              <span>Concept</span>
            </p>
            <h2>{project.name}</h2>
            <p>{project.shortDescription}</p>
            {index === 0 ? <p>Each name is a concept. Nothing on this page is for sale.</p> : null}
            <Link href={`/projects/${project.slug}`}>View {project.name}</Link>
          </div>
        </section>
      ))}
    </article>
  );
}
