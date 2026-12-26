"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { clamp, filmOn } from "@/lib/motion";
import { travel } from "@/lib/travel";

interface Props {
  children: ReactNode;
  /** How long the scene is held once its last line is on screen, in hundredths of a screen. */
  hold: number;
  /** How much of that time the next scene is already moving up. */
  over: number;
  /** Colour behind the scene, and behind the next one once this one is out of sight. */
  from: string;
  to: string;
  /** From here on the scene is fully covered and can leave. */
  gone?: number;
  /** Progress through the hold, 0 to 1. */
  onTravel: (progress: number) => void;
}

/**
 * Holds a scene still while something passes over it, for as long as it takes
 * to scroll `hold`. Without the film it is just the scene.
 */
export function Passage({ children, hold, over, from, to, gone, onTravel }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const stay = useRef<HTMLDivElement>(null);
  const call = useRef(onTravel);
  call.current = onTravel;

  useLayoutEffect(() => {
    const el = stay.current!;
    const size = () => wrap.current?.style.setProperty("--tall", `${el.offsetHeight}px`);
    size();
    const watch = new ResizeObserver(size);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!filmOn()) return;
    const el = wrap.current!;
    return travel(
      () => {
        const room = el.offsetHeight - stay.current!.offsetHeight;
        const screen = (room / hold) * 100;
        return room > 0 ? clamp((screen + room - el.getBoundingClientRect().bottom) / room) : 0;
      },
      (progress) => {
        if (gone !== undefined) el.toggleAttribute("data-gone", progress >= gone);
        call.current(progress);
      },
    );
  }, [hold, gone]);

  return (
    <div
      className="passage"
      ref={wrap}
      style={{ "--hold": hold, "--over": over, "--from": from, "--to": to } as CSSProperties}
    >
      <div className="passage-stay" ref={stay}>
        {children}
      </div>
    </div>
  );
}
