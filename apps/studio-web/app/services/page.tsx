import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Layers3, LifeBuoy, MonitorSmartphone } from "lucide-react";
import { capabilities, processSteps } from "@/data/site";

const serviceIcons = [Compass, MonitorSmartphone, Layers3, LifeBuoy];

export const metadata: Metadata = {
  title: "Services",
  description: "Design, website development, product engineering and launch support from HARICREATIVES.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Services</p>
          <h1>Design, engineering and a site a business can actually use.</h1>
          <p>Work is scoped around the outcome: a clearer story, a working journey and a reliable launch.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap capability-grid">
          {capabilities.map((item, index) => {
            const Icon = serviceIcons[index] ?? Compass;
            const wide = index === 0 || index === 3;
            return (
              <article className={`capability-card${wide ? " is-wide" : ""}`} key={item.title}>
                <span className="capability-index" aria-hidden="true">{`0${index + 1}`}</span>
                <span className="capability-icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <h2>{item.title}</h2>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Process</p>
            <h2>How a project moves forward</h2>
          </div>
          <div className="process-grid">
            {processSteps.map((step) => (
              <article className="process-card" key={step.number}>
                <small>{step.number}</small>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
          <p style={{ marginTop: "2rem" }}>
            <Link className="btn btn-primary" href="/contact">
              Start a Project
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
