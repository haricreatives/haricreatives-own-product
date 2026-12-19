import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInsight, insights } from "@/data/insights";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return insights.map((insight) => ({ slug: insight.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const insight = getInsight(slug);
  if (!insight) return { title: "Note" };
  return { title: insight.title, description: insight.standfirst };
}

export default async function InsightPage({ params }: PageProps) {
  const { slug } = await params;
  const insight = getInsight(slug);
  if (!insight) notFound();

  return (
    <article className="page-light">
      <header className="page-intro wrap prose">
        <p className="eyebrow">Concept note</p>
        <h1 className="display">{insight.title}</h1>
        <p>{insight.standfirst}</p>
      </header>
      <div className="wrap prose" style={{ paddingBottom: "4rem" }}>
        {insight.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <Link className="text-link" href="/insights">
          All notes
        </Link>
      </div>
    </article>
  );
}
