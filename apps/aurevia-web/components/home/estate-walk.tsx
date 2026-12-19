import Link from "next/link";
import { projects } from "@/data/projects";
import { mediaUrl } from "@/lib/media";

export function EstateWalk() {
  return (
    <section className="scenes" id="developments" aria-labelledby="places-title">
      <h2 id="places-title" className="sr-only">
        Places with a point of view
      </h2>
      {projects.map((project) => (
        <article className="scene" data-screen id={`place-${project.slug}`} key={project.slug}>
          <img src={mediaUrl(project.image)} alt={project.imageAlt} />
          <div className="scene-caption">
            <p className="scene-kicker">
              {project.category}
              <span>Concept</span>
            </p>
            <h3>{project.name}</h3>
            <p>{project.shortDescription}</p>
            <Link href={`/projects/${project.slug}`}>View {project.name}</Link>
          </div>
        </article>
      ))}
    </section>
  );
}
