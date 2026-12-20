import { ContactForm } from "@/components/contact/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { RevealHeading } from "@/components/motion/reveal-heading";

export function ContactSection() {
  return (
    <section className="section section--full" id="contact" aria-labelledby="contact-heading">
      <div className="wrap contact-grid">
        <Reveal>
          <div>
            <div className="section-head">
              <p className="eyebrow">Contact</p>
              <RevealHeading as="h2" id="contact-heading" text="Have a project in mind?" />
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
