import { processSteps } from "@/data/site";
import { Reveal } from "@/components/motion/reveal";

export function ProcessSection() {
  return (
    <section className="section" aria-labelledby="process-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Process</p>
            <h2 id="process-heading">A clear path from first conversation to launch</h2>
          </div>
        </Reveal>
        <div className="process-grid">
          {processSteps.map((step) => (
            <article className="process-card" key={step.number}>
              <small>{step.number}</small>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
