import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/data/projects";
import { mediaUrl } from "@/lib/media";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Concept" };
  return {
    title: project.name,
    description: `${project.shortDescription} Fictional portfolio concept.`,
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[index + 1];
  const previous = index > 0 ? projects[index - 1] : undefined;

  return (
    <article>
      <header className="scene">
        <img src={mediaUrl(project.image)} alt={project.imageAlt} />
        <div className="scene-caption">
          <p className="scene-kicker">
            {project.category}
            <span>Concept</span>
          </p>
          <h1>{project.name}</h1>
          <p>{project.locationLabel}</p>
        </div>
      </header>
      <div className="page-light section">
        <div className="wrap detail-grid">
          <div className="prose">
            <p>{project.body}</p>
            <p>{project.shortDescription}</p>
          </div>
          <div>
            <p className="muted">No price, availability, or completion date is published, because none exists.</p>
            <Link className="btn btn-dark" href="/enquire">
              Enquire about this concept
            </Link>
            <nav className="place-tour" aria-label="Continue through the concepts">
              {previous ? <Link href={`/projects/${previous.slug}`}>Back to {previous.name}</Link> : <Link href="/projects">All concepts</Link>}
              {next ? <Link href={`/projects/${next.slug}`}>Continue to {next.name}</Link> : <Link href="/enquire">Enquire now</Link>}
            </nav>
          </div>
        </div>
      </div>
    </article>
  );
}
