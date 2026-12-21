import type { Metadata } from "next";
import Link from "next/link";
import { ExperienceTimeline } from "@/components/about/experience-timeline";
import { FounderCard } from "@/components/home/founder-card";
import { Reveal } from "@/components/motion/reveal";
import { RevealHeading } from "@/components/motion/reveal-heading";
import { bio, caseStudies, education, founder, quickStats, skillGroups } from "@/data/founder";

export const metadata: Metadata = {
  title: "About",
  description:
    "Hari (Manikandan Durairaj) — full-stack developer with 3+ years of production work for US and enterprise clients, now running the independent studio HARICREATIVES.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">About</p>
          <h1>Hello, I&apos;m Hari.</h1>
          <p>
            Full-stack developer with 3+ years shipping production web applications for US and enterprise clients —
            now running HARICREATIVES as an independent studio.
          </p>
        </div>
      </section>

      {/* Intro: founder card + bio + stats */}
      <section className="section">
        <div className="wrap about-grid">
          <Reveal>
            <FounderCard />
          </Reveal>
          <Reveal>
            <div className="about-panel">
              <p className="eyebrow">Profile</p>
              {bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="about-stats">
                {quickStats.map((stat) => (
                  <div key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
              <div className="about-actions">
                <Link className="btn btn-primary" href="/contact">
                  Start a Project
                </Link>
                <a className="btn btn-ghost" href={founder.github} target="_blank" rel="noreferrer noopener">
                  View GitHub
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Skills */}
      <section className="section" aria-labelledby="skills-heading">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <p className="eyebrow">Toolkit</p>
              <RevealHeading as="h2" id="skills-heading" text="The stack I build with" />
            </div>
          </Reveal>
          <div className="skill-groups">
            {skillGroups.map((group) => (
              <article className="skill-group" key={group.title}>
                <h3>{group.title}</h3>
                <div className="skill-tags">
                  {group.items.map((item) => (
                    <span className="skill-tag" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Experience */}
      <section className="section" aria-labelledby="experience-heading">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <p className="eyebrow">Experience</p>
              <RevealHeading as="h2" id="experience-heading" text="Where I've shipped production work" />
            </div>
          </Reveal>
          <ExperienceTimeline />
        </div>
      </section>

      {/* Case studies */}
      <section className="section" aria-labelledby="work-heading">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <p className="eyebrow">Selected work</p>
              <RevealHeading as="h2" id="work-heading" text="Real platforms, real outcomes" />
              <p className="lead">
                Enterprise and client projects I delivered in previous roles — design through deployment.
              </p>
            </div>
          </Reveal>
          <div className="case-grid">
            {caseStudies.map((study) => (
              <article className="case-card" key={study.name}>
                <h3>{study.name}</h3>
                <p className="case-tagline">{study.tagline}</p>
                <div className="case-stack">
                  {study.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <ul className="case-points">
                  {study.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Education + connect */}
      <section className="section" aria-labelledby="education-heading">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <p className="eyebrow">Education</p>
              <RevealHeading as="h2" id="education-heading" text="Foundations" />
            </div>
          </Reveal>
          <div className="edu-list">
            {education.map((item) => (
              <article className="edu-item" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.org}</p>
                <p className="edu-period">
                  {item.period}
                  {item.note ? ` · ${item.note}` : ""}
                </p>
              </article>
            ))}
          </div>

          <Reveal>
            <div className="about-connect">
              <p className="lead">Let&apos;s build something — for your business, or your team.</p>
              <div className="about-actions">
                <Link className="btn btn-primary" href="/contact">
                  Start a Project
                </Link>
                <a className="btn btn-ghost" href={founder.linkedin} target="_blank" rel="noopener">
                  LinkedIn
                </a>
                <a className="btn btn-ghost" href={founder.github} target="_blank" rel="noopener">
                  GitHub
                </a>
                <a className="btn btn-ghost" href={`mailto:${founder.email}`}>
                  Email
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
