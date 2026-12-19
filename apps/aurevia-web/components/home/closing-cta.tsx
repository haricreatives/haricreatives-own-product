import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { mediaUrl } from "@/lib/media";

export function ClosingCta() {
  return (
    <section className="closing" data-screen>
      <div className="closing-media">
        <div className="depth-zoom">
          <img
            src={mediaUrl("aurevia-closing-landscape")}
            alt="Concept landscape of a sunrise over layered ridges and mist."
          />
        </div>
        <div className="closing-shade" />
      </div>
      <div className="closing-copy">
        <p className="closing-kicker">
          <span>The next chapter</span>
        </p>
        <h2 className="closing-title">
          <span>Discover your</span>
          <span className="hero-gold closing-accent">next chapter.</span>
        </h2>
        <p className="closing-lede">Homes, spaces and communities designed for life&apos;s next meaningful phase.</p>
        <Link className="btn btn-gold closing-action" href="/enquire">
          Begin your journey
          <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </section>
  );
}
