import { Fragment } from "react";

/**
 * An all-caps, tight-tracked infinite ticker with masked edges. Pure CSS
 * animation (paused under reduced motion). Decorative, so hidden from a11y tree.
 */
export function Marquee({ items, className = "" }: { items: readonly string[]; className?: string }) {
  const track = [...items, ...items];
  return (
    <div className={`marquee ${className}`.trim()} aria-hidden="true">
      <div className="marquee-track">
        {track.map((item, index) => (
          <Fragment key={index}>
            <span className="marquee-item">{item}</span>
            <i className="marquee-sep">■</i>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
