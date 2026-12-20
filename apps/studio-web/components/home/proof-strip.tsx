import { Globe2, Layers3, Workflow } from "lucide-react";

const proof = [
  {
    icon: Layers3,
    title: "10 Website Experiences",
    detail: "Fictional industry demos",
    meta: "One is live — explore it",
  },
  {
    icon: Workflow,
    title: "Full-Stack Development",
    detail: "Design through deployment",
    meta: "Frontend · Backend · Database",
  },
  {
    icon: Globe2,
    title: "India & Worldwide",
    detail: "Working across markets",
    meta: "US & enterprise clients",
  },
] as const;

export function ProofStrip() {
  return (
    <section className="proof-strip" aria-label="Studio capabilities">
      <div className="wrap proof-grid">
        {proof.map(({ icon: Icon, title, detail, meta }) => (
          <article key={title}>
            <span className="proof-icon" aria-hidden="true">
              <Icon size={20} strokeWidth={1.6} />
            </span>
            <strong>{title}</strong>
            <span className="proof-detail">{detail}</span>
            <span className="proof-meta">{meta}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
