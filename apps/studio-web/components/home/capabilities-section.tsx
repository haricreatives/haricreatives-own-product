import { Compass, Layers3, LifeBuoy, MonitorSmartphone } from "lucide-react";
import { capabilities } from "@/data/site";
import { Reveal } from "@/components/motion/reveal";
import { RevealHeading } from "@/components/motion/reveal-heading";

const icons = [Compass, MonitorSmartphone, Layers3, LifeBuoy];

export function CapabilitiesSection() {
  return (
    <section className="section section--full" id="services" aria-labelledby="capabilities-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Capabilities</p>
            <RevealHeading as="h2" id="capabilities-heading" text="What I bring to a project" />
            <p>Each engagement is shaped around the business outcome, not a list of tools.</p>
          </div>
        </Reveal>
        <div className="capability-grid">
          {capabilities.map((item, index) => {
            const Icon = icons[index] ?? Compass;
            const wide = index === 0 || index === 3;
            return (
              <article className={`capability-card${wide ? " is-wide" : ""}`} key={item.title}>
                <span className="capability-index" aria-hidden="true">{`0${index + 1}`}</span>
                <span className="capability-icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
