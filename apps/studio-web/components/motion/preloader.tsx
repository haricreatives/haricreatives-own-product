"use client";

import { useEffect, useState } from "react";

/**
 * Brand preloader: four gold bars wipe upward while the wordmark settles, then the
 * whole panel lifts away. Skipped entirely under reduced motion.
 */
export function Preloader() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }

    const root = document.documentElement;
    root.classList.add("is-preloading");

    const leaveTimer = window.setTimeout(() => setLeaving(true), 1150);
    const goneTimer = window.setTimeout(() => {
      setGone(true);
      root.classList.remove("is-preloading");
    }, 1750);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(goneTimer);
      root.classList.remove("is-preloading");
    };
  }, []);

  if (gone) return null;

  return (
    <div className={`preloader${leaving ? " is-leaving" : ""}`} aria-hidden="true">
      <div className="preloader-inner">
        <p className="preloader-word">
          HARI <span>CREATIVES</span>
        </p>
        <div className="preloader-bars">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}
