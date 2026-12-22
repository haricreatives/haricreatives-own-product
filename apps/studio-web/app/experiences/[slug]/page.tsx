import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { experiences, getExperience } from "@/data/experiences";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return experiences.map((experience) => ({ slug: experience.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const experience = getExperience(slug);
  if (!experience) return { title: "Experience" };
  return {
    title: experience.name,
    description: `${experience.description} A HARICREATIVES concept demo.`,
    alternates: { canonical: experience.href },
  };
}

export default async function ExperienceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const experience = getExperience(slug);
  if (!experience) notFound();

  const contactHref = `/contact?type=${encodeURIComponent(experience.name)}`;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">
            {experience.number} · {experience.status === "live" ? "Live concept" : "Coming soon"}
          </p>
          <h1>{experience.name}</h1>
          <p>{experience.description}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap page-split">
          <div className="coming-hero">
            <Image
              src={experience.image}
              alt={experience.imageAlt}
              fill
              priority
              sizes="(max-width: 767px) 100vw, 50vw"
            />
          </div>
          <div className="coming-card">
            {experience.status === "live" && experience.demoUrl ? (
              <>
                <h2>{experience.demoName}</h2>
                <p>
                  {experience.demoName} is a fictional developer concept — its own brand, pages and
                  industry-specific interactions. It is a portfolio study, not a commissioned client
                  project or a real business.
                </p>
                <p style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.4rem" }}>
                  <a className="btn btn-primary" href={experience.demoUrl}>
                    Open {experience.demoName}
                  </a>
                  <Link className="btn btn-ghost" href={contactHref}>
                    Start a Project
                  </Link>
                </p>
              </>
            ) : (
              <>
                <h2>Coming soon</h2>
                <p>
                  The {experience.name.toLowerCase()} demo is in progress. It will have its own brand, pages and
                  industry-specific interactions. This page is a labelled concept placeholder until that demo is ready.
                </p>
                <p style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.4rem" }}>
                  <Link className="btn btn-primary" href={contactHref}>
                    Start a Project
                  </Link>
                  <Link className="btn btn-ghost" href="/experiences">
                    All experiences
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
