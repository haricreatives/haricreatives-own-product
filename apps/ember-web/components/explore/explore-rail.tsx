"use client";

import { useEffect, useRef, useState } from "react";

type Step = { id: string; no: string; label: string };

/**
 * Fixed chapter rail for /explore: 01–06, the current one marked.
 *
 * Discrete activation (zero-jank-scroll class A): one IntersectionObserver
 * watches the chapter sections against a thin line 40% down the viewport,
 * and React state changes only when the active chapter (or the rail's
 * visibility) actually changes — never per scroll frame. Links are plain
 * anchors, so they work without JavaScript and scroll-margin keeps headings
 * clear of the fixed header. Hidden (and out of the tab order) while the hero
 * or the closing band is on screen; CSS hides it entirely on narrow screens.
 */
export function ExploreRail({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const rail = ref.current;
    const wrapper = rail?.closest<HTMLElement>("[data-steps]");
    if (!rail || !wrapper) return;
    const sections = steps
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    const line = { rootMargin: "-40% 0px -59% 0px", threshold: 0 };
    const stepObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(sections.indexOf(entry.target as HTMLElement));
      }
    }, line);
    const spanObserver = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    }, line);

    sections.forEach((s) => stepObserver.observe(s));
    spanObserver.observe(wrapper);
    return () => {
      stepObserver.disconnect();
      spanObserver.disconnect();
    };
  }, [steps]);

  return (
    <nav
      ref={ref}
      className={`x-rail${visible ? " is-visible" : ""}`}
      aria-label="Chapters"
      aria-hidden={visible ? undefined : true}
    >
      <ol>
        {steps.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={i === active ? "step" : undefined} tabIndex={visible ? undefined : -1}>
              <span className="x-rail-no">{s.no}</span>
              <span className="x-rail-label">{s.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
