"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Marks an element, or `each` of its parts, with `data-on` the first time it
 * comes into view. Says whether that has happened yet.
 */
export function useCue(ref: RefObject<HTMLElement | null>, each?: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.on = "";
          setOn(true);
          watch.unobserve(e.target);
        }
      },
      // A fifth of the way up the screen, so it is really there to be seen.
      { rootMargin: "0px 0px -20% 0px" },
    );
    if (each) for (const el of root.querySelectorAll(each)) watch.observe(el);
    else watch.observe(root);
    return () => watch.disconnect();
  }, [ref, each]);
  return on;
}
