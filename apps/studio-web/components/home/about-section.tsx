import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";

export function AboutSection() {
  return (
    <section className="section" id="about" aria-labelledby="about-heading">
      <div className="wrap about-grid">
        <Reveal>
          <div className="portrait-frame" aria-hidden="true">
            <div className="portrait-mark">H</div>
            <p className="portrait-caption">Founder-led studio</p>
          </div>
        </Reveal>
        <Reveal>
          <div className="about-panel">
            <p className="eyebrow">About Hari</p>
            <h2 id="about-heading">Hello, I'm Hari.</h2>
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
