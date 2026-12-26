"use client";

import { useEffect, useRef, useState } from "react";
import type { Dough, DoughLook } from "@/components/dough/engine";
import { blend, DAY, DROWSY, MOON, SUNRISE, type Light } from "@/components/dough/light";
import { useDough } from "@/components/dough/use-dough";
import { Passage } from "@/components/stage/passage";
import { between, easeInOut, easeOut, filmOn, shoot, smooth, type Shot } from "@/lib/motion";

const BUTTER = "#ffd95a";
const ASLEEP: DoughLook = {
  rise: 0.1,
  bake: 0,
  dark: 0.5,
  topping: "plain",
  flour: 1,
  ground: "#7ba4fb",
  edge: 0,
};

/** dark: nothing yet. rolling: the opening shot. open: the page is all yours. */
type Scene = "dark" | "rolling" | "open";

export function Hero() {
  const stage = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLHeadingElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const edges = useRef({ asleep: 0, awake: 0 });
  const isAwake = useRef(false);
  const covered = useRef(0);
  const opened = useRef(false);
  const shot = useRef<Shot | null>(null);
  const [awake, setAwake] = useState(false);
  const [scene, setScene] = useState<Scene>("dark");

  const { dough, ready } = useDough({
    stage,
    holder,
    text: word,
    look: ASLEEP,
    eager: true,
    onMeasure(d: Dough, size, baseline) {
      edges.current = { asleep: baseline - size * 0.21, awake: baseline + size * 0.33 };
      d.onEdge = (edge) => {
        if (grip.current) grip.current.style.transform = `translateY(${edge}px)`;
      };
      if (!opened.current) {
        opened.current = true;
        if (filmOn() && scrollY < innerHeight * 0.3 && !document.hidden) {
          open(d);
          return;
        }
        d.shine(filmOn() ? DROWSY : DAY, 0);
        setScene("open");
      }
      if (shot.current) return;
      const edge = isAwake.current ? edges.current.awake : edges.current.asleep;
      d.set({ edge }, true);
    },
  });

  /** From very near, in the dark, out to the whole bed in the morning. */
  const open = (d: Dough) => {
    const w = holder.current!.clientWidth;
    const h = holder.current!.clientHeight;
    const { x, y, w: wide } = d.word;
    const eye = { x: x + wide * (w > h ? 0.27 : 0.5), y: y + d.word.h * (w > h ? 0.56 : 0.36) };
    const low = h * 1.25;
    let tucked = false;
    setScene("rolling");
    d.set({ edge: low }, true);
    d.shine(MOON, 0);

    const roll = (s: number) => {
      const back = easeInOut(between(s, 0.5, 3.5));
      // Nearness is felt as a ratio, so it is the power that moves evenly.
      const near = 5.4 ** (1 - back) * (1 + 0.1 * (1 - between(s, 0, 1.4)));
      d.lookAt(eye.x + (w / 2 - eye.x) * back, eye.y + (h / 2 - eye.y) * back, near);

      const dawn = smooth(between(s, 0.7, 2.5));
      const day = smooth(between(s, 2.3, 4));
      const light: Light = blend(blend(MOON, SUNRISE, dawn), DROWSY, day);
      light.beam[0] = -0.1 + 0.52 * easeOut(between(s, 0.3, 4));
      d.shine(light, 0);

      const up = easeOut(between(s, 2.5, 3.9));
      d.drag(low + (edges.current.asleep - low) * up);
      if (!tucked && s > 3.45) {
        tucked = true;
        d.jolt(0.55);
        setScene("open");
      }
    };
    roll(0);
    const cut = shoot(4.2, roll, () => {
      stop();
      shot.current = null;
      d.lookAt();
      d.set({ edge: edges.current.asleep });
      d.shine(DROWSY, 3);
    });
    shot.current = cut;
    // Whoever is in a hurry gets the page at once.
    const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    const hurry = () => cut.hurry();
    const stop = () => events.forEach((e) => removeEventListener(e, hurry));
    events.forEach((e) => addEventListener(e, hurry, { passive: true }));
  };

  useEffect(() => () => shot.current?.stop(), []);

  // If the dough never comes, the page opens without it.
  useEffect(() => {
    const late = setTimeout(() => setScene((s) => (s === "dark" ? "open" : s)), 4000);
    return () => clearTimeout(late);
  }, []);

  // The header waits for the same moment.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-open", scene === "open");
  }, [scene]);

  const wake = (next: boolean) => {
    isAwake.current = next;
    setAwake(next);
    const d = dough.current;
    if (!d) return;
    d.set(
      next
        ? { rise: 1, bake: 1, edge: edges.current.awake }
        : { rise: ASLEEP.rise, bake: 0, edge: edges.current.asleep },
    );
    if (!filmOn()) return;
    shot.current?.stop();
    d.jolt(next ? 0.8 : 0.4);
    if (!next) {
      d.shine(DROWSY, 1.5);
      shot.current = null;
      d.lookAt();
      return;
    }
    // The curtains open: sun comes in low and strong, crosses the bed, and it is day.
    const w = holder.current!.clientWidth;
    const h = holder.current!.clientHeight;
    const { x, y, w: wide, h: tall } = d.word;
    let popped = 0;
    shot.current = shoot(
      3.6,
      (s) => {
        const light = blend(
          blend(DROWSY, SUNRISE, smooth(between(s, 0, 0.7))),
          DAY,
          smooth(between(s, 2, 3.6)),
        );
        light.beam[0] = 0.02 + 0.75 * easeInOut(between(s, 0.1, 3.4));
        light.beam[3] = 0.85 + 0.5 * between(s, 0, 3.4);
        d.shine(light, 0);
        // Lean in along the word as it wakes, then step back.
        const lean = smooth(between(s, 0, 1.1)) * (1 - smooth(between(s, 2.2, 3.6)));
        const along = x + wide * (0.3 + 0.4 * between(s, 0.2, 2.6));
        const near = 1 + 0.16 * lean;
        d.lookAt(w / 2 + (along - w / 2) * lean * 0.2, h / 2 + (y + tall / 2 - h / 2) * lean * 0.2, near);
        const beat = Math.floor(between(s, 0.3, 2.4) * 4);
        if (beat > popped) {
          popped = beat;
          d.jolt(0.34);
        }
      },
      () => {
        shot.current = null;
        d.lookAt();
        d.shine(DAY, 0);
      },
    );
  };

  const pull = useRef<{ from: number; edge: number } | null>(null);
  const letGo = () => {
    const d = dough.current;
    if (!pull.current || !d) return;
    pull.current = null;
    d.dragging = false;
    const { asleep, awake: low } = edges.current;
    // A short tug is enough to change its mind.
    const far = (d.edge - asleep) / (low - asleep);
    const next = isAwake.current ? far > 0.7 : far > 0.3;
    if (next !== isAwake.current) wake(next);
    else d.set({ edge: next ? low : asleep });
  };

  return (
    <Passage
      hold={130}
      over={67}
      from={BUTTER}
      to={BUTTER}
      onTravel={(t) => {
        // The blanket goes over everything, turned-down side first, until there is only butter.
        covered.current = t;
        dough.current?.cover(smooth(between(t, 0, 0.36)), smooth(between(t, 0.09, 0.44)));
        dough.current?.fade(smooth(between(t, 0.33, 0.48)), BUTTER);
        copy.current?.style.setProperty("--away", String(between(t, 0.02, 0.22)));
        stage.current?.toggleAttribute("data-away", t > 0.12);
      }}
    >
      <section
        className={`hero${ready ? " is-dough" : ""}${awake ? " is-awake" : ""}`}
        data-scene={scene}
        ref={stage}
      >
        <h1 className="hero-word" ref={word} aria-label="Overslept">
          <span>Over</span>
          <span>slept</span>
        </h1>
        <div className="hero-blanket" aria-hidden />
        <div className="dough-layer" ref={holder} aria-hidden />
        <div
          className="hero-grip"
          ref={grip}
          data-own
          aria-hidden
          onPointerDown={(e) => {
            const d = dough.current;
            if (!d || e.button > 0 || covered.current > 0.05 || shot.current) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pull.current = { from: e.clientY, edge: d.edge };
            d.dragging = true;
          }}
          onPointerMove={(e) => {
            const d = dough.current;
            if (!pull.current || !d) return;
            const { asleep, awake: low } = edges.current;
            const to = pull.current.edge + e.clientY - pull.current.from;
            d.drag(Math.max(asleep - (low - asleep) * 0.5, Math.min(low + 30, to)));
          }}
          onPointerUp={letGo}
          onPointerCancel={letGo}
        />

        <div className="hero-copy" ref={copy}>
          <div aria-live="polite">
            <p className="hero-line">
              {awake ? "Good morning. That took a while." : "A bakery for people who don’t get up early."}
            </p>
            <p className="hero-note">
              {awake
                ? "Out of the oven, and the doors open at eleven. No alarm clock was used."
                : "Our dough sleeps for eighteen hours. Poke it, pull the blanket down, or let it lie."}
            </p>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className={`btn ${awake ? "btn-line" : "btn-jam"}`}
              onClick={() => wake(!awake)}
            >
              {awake ? "Back to bed" : "Wake them up"}
            </button>
            <a className={`btn ${awake ? "btn-jam" : "btn-line"}`} href="#counter">
              Fill a box
            </a>
          </div>
        </div>
      </section>
    </Passage>
  );
}
