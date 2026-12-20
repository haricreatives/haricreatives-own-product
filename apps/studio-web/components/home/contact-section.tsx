import { ContactForm } from "@/components/contact/contact-form";
import { Reveal } from "@/components/motion/reveal";

export function ContactSection() {
  return (
    <section className="section" id="contact" aria-labelledby="contact-heading">
      <div className="wrap contact-grid">
        <Reveal>
          <div>
            <div className="section-head">
              <p className="eyebrow">Contact</p>
              <h2 id="contact-heading">Have a project in mind?</h2>
              <p className="lead">
                Tell me what you're building. Let's create an experience your customers remember.
              </p>
            </div>
          </div>
        </Reveal>
        <div className="contact-card">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
