import type { Metadata } from "next";
import Link from "next/link";
import { insights } from "@/data/insights";

export const metadata: Metadata = {
  title: "Insights",
  description: "Short concept notes on light, landscape, and shared ground. Not market advice.",
};

export default function InsightsPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Insights</p>
        <h1 className="display">Notes, not a journal of record</h1>
        <p className="prose muted">Three short positions. They are not research, news, or guidance on buying land.</p>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap insight-list">
          {insights.map((insight) => (
            <article key={insight.slug}>
              <p className="eyebrow">Concept note</p>
              <h2>
                <Link href={`/insights/${insight.slug}`}>{insight.title}</Link>
              </h2>
              <p>{insight.standfirst}</p>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
}
