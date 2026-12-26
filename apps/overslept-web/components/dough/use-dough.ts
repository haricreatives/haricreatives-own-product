"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Dough, type DoughLook } from "./engine";

/** Sent to the window when someone jumps ahead, so no dough is late. */
export const DOUGH_NOW = "dough:now";

interface Setup {
  /** Element the picture fills. Pressing anywhere in it presses the dough. */
  stage: RefObject<HTMLElement | null>;
  /** Empty element that receives the canvas. */
  holder: RefObject<HTMLElement | null>;
  /** The real text that is drawn as dough. */
  text: RefObject<HTMLElement | null>;
  look: DoughLook;
  toppings?: boolean;
  frame?: boolean;
  /** Letters it may be asked to become. */
  also?: string;
  /** Start at once instead of when it comes near the screen. */
  eager?: boolean;
  onMeasure?: (dough: Dough, size: number, baseline: number) => void;
}

/**
 * Lays dough over a piece of real text. The text stays in the page: it is what
 * screen readers read, what shows until the dough is ready, and what is left
 * when the browser cannot draw it.
 */
export function useDough({ stage, holder, text, look, toppings, frame, also, eager, onMeasure }: Setup) {
  const dough = useRef<Dough | null>(null);
  const measured = useRef(onMeasure);
  measured.current = onMeasure;
  const first = useRef(look);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = stage.current;
    const box = holder.current;
    const word = text.current;
    if (!root || !box || !word) return;

    let gone = false;
    let d: Dough | null = null;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");

    const make = () => {
      const canvas = document.createElement("canvas");
      box.append(canvas);
      try {
        d = new Dough({
          canvas,
          text: word,
          look: first.current,
          toppings,
          frame,
          also,
          still: calm.matches,
          onMeasure: (size, baseline) => {
            if (d) measured.current?.(d, size, baseline);
          },
          onReady: () => {
            if (d && !gone) setReady(true);
          },
          onLost: () => {
            canvas.remove();
            setReady(false);
          },
        });
        dough.current = d;
      } catch {
        canvas.remove();
      }
    };

    const begin = () => {
      const family = getComputedStyle(word).fontFamily;
      void document.fonts
        .load(`40px ${family}`, word.textContent || "O")
        .catch(() => undefined)
        .then(() => {
          if (!gone) make();
        });
    };
    // It starts when it comes near, when someone jumps ahead, or in a quiet moment.
    let begun = false;
    let quiet = 0;
    const start = () => {
      if (begun) return;
      begun = true;
      rest();
      begin();
    };
    // Kneading is work, and would show in the opening shot.
    const soon = () => {
      clearTimeout(quiet);
      if (document.documentElement.hasAttribute("data-open")) start();
      else quiet = window.setTimeout(soon, 400);
    };
    const near = new IntersectionObserver(([entry]) => entry?.isIntersecting && soon(), {
      rootMargin: "120% 0px",
    });
    if (!eager) quiet = window.setTimeout(soon, 6500);
    const rest = () => {
      near.disconnect();
      clearTimeout(quiet);
      removeEventListener(DOUGH_NOW, start);
    };
    addEventListener(DOUGH_NOW, start);
    if (eager) start();
    else near.observe(box);

    // A finger or a mouse. Links, buttons and fields keep their own presses.
    const own = (e: Event) => !!(e.target as Element).closest("a, button, input, select, label, [data-own]");
    const at = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const down = (e: PointerEvent) => {
      if (own(e) || e.button > 0) return;
      const [x, y] = at(e);
      d?.poke(x, y, 0.3);
      d?.hold(x, y, 0.03);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        const r = box.getBoundingClientRect();
        d?.glance(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      }
      if (own(e)) return d?.lift();
      const [x, y] = at(e);
      if (e.buttons) d?.hold(x, y, 0.035);
      else if (e.pointerType === "mouse") d?.hold(x, y, 0.006);
    };
    const up = () => d?.lift();
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    const away = () => {
      up();
      d?.glance(0, 0);
    };
    root.addEventListener("pointerleave", away);

    return () => {
      gone = true;
      rest();
      d?.destroy();
      dough.current = null;
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("pointerleave", away);
    };
  }, [stage, holder, text, toppings, frame, also, eager]);

  return { dough, ready };
}
