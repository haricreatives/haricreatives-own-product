"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { DoughLook } from "@/components/dough/engine";
import { blend, DAY, MOON, SUNRISE, type Light } from "@/components/dough/light";
import { useDough } from "@/components/dough/use-dough";
import { Passage } from "@/components/stage/passage";
import { Risen } from "@/components/stage/risen";
import { useCue } from "@/components/stage/use-cue";
import { between, filmOn, smooth } from "@/lib/motion";

const HOURS = 18;
const BUTTER = "#ffd95a";

/** From four in the afternoon, through the night, to ten the next morning. */
const SKY = [
  "#ffd95a",
  "#ffc661",
  "#f7a27a",
  "#6d5bb5",
  "#4b43a0",
  "#363390",
  "#2a2b7d",
  "#21246c",
  "#1b1f5b",
  "#1b1f5b",
  "#1c2263",
  "#20296f",
  "#26337f",
  "#2d3f92",
  "#354ca6",
  "#3d58b8",
  "#9cbbff",
  "#93b5ff",
  "#8fb4ff",
];
const LIGHT = new Set([0, 1, 2, 16, 17, 18]);

const NOTES: [from: number, title: string, text: string][] = [
  [
    0,
    "Just mixed",
    "Flour, water, salt, a spoon of yesterday’s dough. It’s tight and a bit cross. Baked now, it would taste of flour.",
  ],
  [
    3,
    "Settling down",
    "Into the cold room, under a cloth. The yeast has found the sugar and starts to blow bubbles, slowly.",
  ],
  [
    7,
    "Fast asleep",
    "The cold keeps the yeast slow, and the flavour catches up. This is the part most bakeries skip.",
  ],
  [
    13,
    "Turning over",
    "Nearly twice the size, soft, full of air. Press it: the dent takes its time coming back. That’s how you tell.",
  ],
  [17, "Awake", "Ten in the morning. We’re up as well. An hour in the oven, and the doors open."],
];

const START = 9;
const clockAt = (hour: number) => `${String((16 + hour) % 24).padStart(2, "0")}:00`;
const lookAt = (hour: number): DoughLook => ({
  rise: hour / HOURS,
  bake: 0,
  dark: 0.5,
  topping: "plain",
  flour: 0.8,
  ground: SKY[hour]!,
  edge: null,
});

/** The light through the window, hour by hour: low sun, dusk, moon, and sun again. */
const GOLD: Light = {
  ...SUNRISE,
  key: [1.3, 1.02, 0.72],
  air: [0.92, 0.9, 0.96],
  beam: [0.3, 0.4, 0.5, 1.2],
};
const DUSK: Light = {
  ...SUNRISE,
  dir: [0.8, -0.3, 0.36],
  key: [1.35, 0.95, 0.78],
  air: [0.9, 0.84, 0.96],
  beam: [0.3, 0.4, 0.42, 1.1],
};
const NIGHT: Light = {
  ...MOON,
  key: [0.98, 1.14, 1.45],
  air: [0.52, 0.57, 0.82],
  beam: [0.2, 0.3, 0.8, 0.85],
};
const DAWN: Light = {
  ...SUNRISE,
  dir: [-0.85, -0.2, 0.36],
  key: [1.35, 1.04, 0.86],
  air: [0.95, 0.94, 1.04],
  beam: [0.3, 0.34, 0.4, 1.1],
};
const LIGHTS: [hour: number, light: Light][] = [
  [0, DAY],
  [1.2, GOLD],
  [3, DUSK],
  [5, NIGHT],
  [14.2, NIGHT],
  [16, DAWN],
  [18, DAY],
];

function lightAt(hour: number): Light {
  let i = 0;
  while (i < LIGHTS.length - 2 && LIGHTS[i + 1]![0] < hour) i++;
  const [from, a] = LIGHTS[i]!;
  const [to, b] = LIGHTS[i + 1]!;
  const light = blend(a, b, smooth(between(hour, from, to)));
  // It crosses the room once in the evening, and once more as the moon does.
  const night = between(hour, 3.6, 15);
  const evening = between(hour, 0, 3.6);
  light.beam[0] = night > 0 ? 0.06 + 0.7 * night : 0.2 + 0.75 * evening;
  light.beam[1] = 0.46 - 0.16 * Math.sin((night || evening) * Math.PI);
  light.beam[2] *= night > 0 ? smooth(between(hour, 3.6, 5)) : 1 - smooth(between(hour, 2.8, 3.6));
  if (hour > 15)
    light.beam[2] = Math.max(
      light.beam[2],
      0.4 * smooth(between(hour, 15, 16)) * (1 - between(hour, 16.6, 18)),
    );
  if (night > 0)
    light.dir = [
      light.dir[0] + 0.9 * (night - 0.35) * smooth(between(hour, 4, 6)) * (1 - smooth(between(hour, 13, 15))),
      light.dir[1],
      light.dir[2],
    ];
  return light;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function skyAt(hour: number) {
  const i = Math.min(HOURS - 1, Math.floor(hour));
  // On the way into the night and out of it there is a moment when neither dark
  // nor light words can be read, so the sky does not linger there.
  const turns = LIGHT.has(i) !== LIGHT.has(i + 1);
  const part = turns ? smooth(between(hour - i, 0.42, 0.58)) : hour - i;
  const a = rgb(SKY[i]!);
  const b = rgb(SKY[i + 1]!);
  return `#${a
    .map((v, k) =>
      Math.round(v + (b[k]! - v) * part)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** Where in the hold the night ends, and where the camera dives into the dough. */
const NIGHT_END = 0.64;
const DIVE = [0.68, 0.87] as const;
const HOLD = 330;

export function Sleep() {
  const stage = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLParagraphElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const exact = useRef(START);
  const [hour, setHour] = useState(START);
  const { dough, ready } = useDough({
    stage,
    holder,
    text: number,
    look: lookAt(START),
    also: "0123456789",
    onMeasure: () => {
      const n = number.current!.getBoundingClientRect();
      const h = holder.current!.getBoundingClientRect();
      middle.current = { x: n.left + n.width / 2 - h.left, y: n.top + n.height / 2 - h.top };
      pose();
    },
  });
  const note = [...NOTES].reverse().find(([from]) => hour >= from)!;
  const dive = useRef(0);
  const middle = useRef({ x: 0, y: 0 });
  useCue(stage);

  /** Everything that follows the scroll exactly, between the whole hours too. */
  const pose = () => {
    const d = dough.current;
    if (!d || !filmOn()) return;
    const h = exact.current;
    d.set({ ground: skyAt(h), rise: h / HOURS }, true);
    const light = lightAt(h);
    const into = dive.current;
    const w = holder.current!.clientWidth;
    const tall = holder.current!.clientHeight;
    if (into > 0) {
      const t = into * into * (3 - 2 * into);
      const { x, y } = d.peak;
      const go = 1 - (1 - t) ** 2;
      d.lookAt(w / 2 + (x - w / 2) * go, tall / 2 + (y - tall / 2) * go, 15 ** (t * t));
    } else {
      // It nearly doubles while it sleeps. The camera does that: it stands
      // further off in the evening, and comes nearer all night.
      const near = 0.6 + (0.4 * h) / HOURS;
      const at = (seen: number, half: number, centre: number) =>
        centre - (centre - half) / near + (seen - half) / near;
      const { x, y } = middle.current;
      d.lookAt(at(w / 2, w / 2, x), at(tall / 2, tall / 2, y), near);
      // The window stays where it is in the picture.
      light.beam[0] = at(light.beam[0] * w, w / 2, x) / w;
      light.beam[1] = at(light.beam[1] * tall, tall / 2, y) / tall;
      light.beam[3] /= near;
    }
    d.shine(light, 0);
    d.fade(smooth(between(into, 0.6, 0.88)), BUTTER);
  };

  useLayoutEffect(() => {
    dough.current?.measure();
    if (filmOn()) {
      dough.current?.jolt(0.32);
      return;
    }
    dough.current?.set(lookAt(hour));
  }, [dough, hour]);

  const at = { "--at": hour / HOURS } as React.CSSProperties;

  return (
    <Passage
      hold={HOLD}
      over={50}
      from={BUTTER}
      to={BUTTER}
      onTravel={(t) => {
        exact.current = between(t, 0.03, NIGHT_END) * HOURS;
        dive.current = between(t, ...DIVE);
        setHour(Math.round(exact.current));
        // The words step aside when the camera goes in.
        const left = String(1 - between(t, DIVE[0] - 0.02, DIVE[0] + 0.05));
        for (const el of words.current?.children ?? []) {
          if (el !== number.current) (el as HTMLElement).style.opacity = left;
        }
        pose();
      }}
    >
      <section
        className={`sleep${ready ? " is-dough" : ""}${LIGHT.has(hour) ? " is-day" : ""}`}
        id="sleep"
        data-cue=""
        ref={stage}
        style={{ backgroundColor: SKY[hour] }}
      >
        <div className="dough-layer" ref={holder} aria-hidden />
        <div className="sleep-inner" ref={words}>
          <h2 className="h2">
            <Risen>It sleeps for eighteen hours</Risen>
          </h2>
          <p className="sleep-number" ref={number} style={at} aria-hidden>
            {hour}
          </p>
          <div className="sleep-note" aria-live="polite">
            <p className="sleep-clock">
              {clockAt(hour)}
              <span>{hour === 1 ? "1 hour in" : `${hour} hours in`}</span>
            </p>
            <h3 className="h3">{note[1]}</h3>
            <p>{note[2]}</p>
          </div>
          <div className="sleep-slide">
            <input
              type="range"
              min={0}
              max={HOURS}
              step={1}
              value={hour}
              style={at}
              aria-label="Hours the dough has slept"
              aria-valuetext={`${hour} hours, ${clockAt(hour)}, ${note[1]}`}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (!filmOn()) return setHour(next);
                // The night belongs to the scroll, so the slider moves the page.
                const held = stage.current!.closest<HTMLElement>(".passage")!;
                const stay = stage.current!.offsetHeight;
                const room = held.offsetHeight - stay;
                const start = held.getBoundingClientRect().top + scrollY + stay - (room / HOLD) * 100;
                const at = 0.03 + (NIGHT_END - 0.03) * (next / HOURS);
                scrollTo({ top: start + room * at, behavior: "instant" });
              }}
            />
            <p className="sleep-ends" aria-hidden>
              <span>Four in the afternoon</span>
              <span>Ten in the morning</span>
            </p>
          </div>
        </div>
      </section>
    </Passage>
  );
}
