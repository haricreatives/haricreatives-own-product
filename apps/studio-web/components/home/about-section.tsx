import Link from "next/link";
import { FounderCard } from "@/components/home/founder-card";
import { Reveal } from "@/components/motion/reveal";
import { RevealHeading } from "@/components/motion/reveal-heading";

export function AboutSection() {
  return (
    <section className="section section--full" id="about" aria-labelledby="about-heading">
      <div className="wrap about-grid">
        <Reveal>
          <FounderCard />
        </Reveal>
        <Reveal>
          <div className="about-panel">
            <p className="eyebrow">About Hari</p>
            <RevealHeading as="h2" id="about-heading" text="Hello, I'm Hari." />
            <h3>Developer by profession. Creator by passion.</h3>
            <p>
              I'm a full-stack developer focused on creating meaningful digital experiences. My work brings together
              design, frontend development, backend engineering and product thinking. I enjoy turning ideas into
              polished, responsive and reliable websites and web applications—from the first concept through to
              deployment.
            </p>
            <p>
              I believe a great website should do more than look good. It should communicate value, build trust and
              help a business move forward.
            </p>
            <p className="note">Clients work directly with me, from the first conversation through launch.</p>
            <p style={{ marginTop: "1.4rem" }}>
              <Link className="btn btn-primary" href="/about">
                More About Me
              </Link>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
