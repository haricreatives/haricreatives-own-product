import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "Hari is a full-stack developer and the founder of HARI CREATIVES, an independent creative studio.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">About</p>
          <h1>Hello, I'm Hari.</h1>
          <p>Developer by profession. Creator by passion.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap about-grid">
          <div className="portrait-frame" aria-hidden="true">
            <div className="portrait-mark">H</div>
            <p className="portrait-caption">Founder-led studio</p>
          </div>
          <div className="about-panel">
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
            <p>
              HARI CREATIVES is a founder-led studio. Clients work directly with me, from the first conversation
              through design, engineering and launch.
            </p>
            <p style={{ marginTop: "1.4rem" }}>
              <Link className="btn btn-primary" href="/contact">
                Start a Project
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
