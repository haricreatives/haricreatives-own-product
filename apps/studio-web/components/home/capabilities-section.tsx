import { Compass, Layers3, LifeBuoy, MonitorSmartphone } from "lucide-react";
import { capabilities } from "@/data/site";
import { Reveal } from "@/components/motion/reveal";

const icons = [Compass, MonitorSmartphone, Layers3, LifeBuoy];

export function CapabilitiesSection() {
  return (
    <section className="section" id="services" aria-labelledby="capabilities-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Capabilities</p>
            <h2 id="capabilities-heading">What I bring to a project</h2>
            <p>Each engagement is shaped around the business outcome, not a list of tools.</p>
          </div>
        </Reveal>
        <div className="capability-grid">
          {capabilities.map((item, index) => {
            const Icon = icons[index] ?? Compass;
            return (
              <article className="capability-card" key={item.title}>
                <span className="capability-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.6} />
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
