"use client";

import { useEffect, useRef, useState } from "react";
import { mapUrl, photoUrl, stations } from "@/data/who";
import { Lamp, type Frame } from "./light";

const LAST = stations.length - 1;
/** Kept clear of notes at the top of the stage, in pixels at the normal text size. */
const HEADER = 92;
const DAY_START = stations[1]!.minutes;
const DAY_LENGTH = stations[LAST]!.minutes - DAY_START;
/** Photo above, words below. The same condition is in who.css. A phone on its side is too short for it. */
const stacked = (w: number, h: number) => w <= h || (w < 820 && h >= 500);
const onRail = (minutes: number) => (minutes - DAY_START) / DAY_LENGTH;

const clock = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(Math.floor(minutes % 60)).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
/** Share of the way to a target covered in `dt` seconds, whatever the frame rate. */
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

type Layout = { frame: Frame; crop: Frame; fade: [number, number, number, number]; radius: number };

/**
 * Where station `i` puts its photo on a stage of `w` by `h`, and which part of
 * it shows. The words have the left side to themselves, or the bottom on phones.
 */
function layOut(i: number, w: number, h: number): Layout {
  const { photo, focus } = stations[i]!;
  let frame: Frame;
  let fade: Layout["fade"];
  let radius: number;
  if (stacked(w, h)) {
    frame = { x: 0, y: 0, w, h: h * (i ? 0.6 : 0.7) };
    fade = [0, i === LAST ? 0.2 : 0, 0, 0.42];
    radius = 0.85;
  } else {
    const fw = i ? Math.min(w * 0.68, h * 1.35) : Math.min(w * 0.8, h * 1.6);
    frame = { x: w - fw, y: 0, w: fw, h };
    fade = [i === LAST ? 0.38 : 0.46, i === LAST ? 0.14 : 0, w > h * 1.98 ? 0.2 : 0, i ? 0.16 : 0.4];
    radius = i ? 0.74 : 0.84;
  }
  const shape = photo.width / photo.height / (frame.w / frame.h);
  // A little less than the photo allows, so leaning in never shows its edge.
  const cw = Math.min(1, 1 / shape) * 0.95;
  const ch = Math.min(1, shape) * 0.95;
  const crop = {
    x: clamp(focus[0] - cw / 2, 0.025, 0.975 - cw),
    y: clamp(focus[1] - ch / 2, 0.025, 0.975 - ch),
    w: cw,
    h: ch,
  };
  return { frame, crop, fade, radius };
}

/** A point of the photo, as fractions of the frame. */
const inFrame = ([u, v]: [number, number], { crop }: Layout): [number, number] => [
  (u - crop.x) / crop.w,
  (v - crop.y) / crop.h,
];

/**
 * The dark kitchen: one sticky canvas behind eight real steps of copy.
 *
 * The visitor's pointer or finger is the lamp. Left alone, the lamp wanders
 * between the notes by itself. Each step owns a stretch of scroll; its light
 * dies at the edges of that stretch, which is when the photograph is changed.
 *
 * Without WebGL, or with reduced motion, the steps are a plain illustrated
 * article (see who.css) and this component adds nothing to it.
 */
export function HandsStage() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const lightsUp = useRef(false);
  const [active, setActive] = useState(0);
  const [lights, setLights] = useState(false);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    lightsUp.current = lights;
  }, [lights]);

  useEffect(() => {
    if (plain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = section.current!;
    const box = stage.current!;
    const surface = canvas.current!;
    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
    const copies = steps.map((s) => s.querySelector<HTMLElement>("[data-copy]")!);
    const notes = stations.map((_, i) => Array.from(box.querySelectorAll<HTMLElement>(`[data-note="${i}"]`)));
    const clockText = time.current!;
    const mark = marker.current!;

    let lamp: Lamp;
    try {
      lamp = new Lamp(surface, () => {
        if (!lit && lamp.has(stations[index]!.key)) lit = performance.now();
      });
    } catch {
      setPlain(true);
      return;
    }

    let width = 0;
    let height = 0;
    let top = 0;
    let total = 0;
    let railWidth = 0;
    let header = HEADER;
    let scale = 1;
    let spans: { top: number; height: number }[] = [];
    let layouts: Layout[] = [];

    const measure = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      top = root.getBoundingClientRect().top + window.scrollY;
      total = root.offsetHeight;
      spans = steps.map((s) => ({ top: s.offsetTop, height: s.offsetHeight }));
      layouts = stations.map((_, i) => layOut(i, width, height));
      railWidth = mark.parentElement!.clientWidth;
      // Text is larger on a TV, and everything measured in text grows with it.
      const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      header = HEADER * unit;
      const dock = box.querySelector<HTMLElement>(".hands-dock")!.offsetTop - 8;
      const ratio = Math.min(window.devicePixelRatio || 1, width < 820 ? 2 : 1.5) * scale;
      lamp.resize(Math.round(width * ratio), Math.round(height * ratio));
      notes.forEach((list, i) => {
        const { frame } = layouts[i]!;
        const copy = copies[i]!;
        const words = {
          left: copy.offsetLeft + steps[i]!.offsetLeft,
          top: parseFloat(getComputedStyle(copy).top) || 0,
        };
        const boxes = list.map((el) => {
          const text = el.firstElementChild as HTMLElement;
          return { w: text.offsetWidth, h: text.offsetHeight };
        });
        const taken: { x0: number; x1: number; y: number; h: number }[] = [];
        list.forEach((el, n) => {
          const note = stations[i]!.notes[n]!;
          const [fx, fy] = inFrame(note.at, layouts[i]!);
          const nx = frame.x + fx * frame.w;
          const ny = frame.y + fy * frame.h;
          const { w, h } = boxes[n]!;
          const lead = (width < 820 ? 37 : 60) * unit;
          // On the side it asks for if there is room, else on the other, else not at all.
          const fits = (side: "left" | "right") => {
            const x0 = side === "left" ? nx - lead - w : nx;
            const x1 = side === "left" ? nx : nx + lead + w;
            const floor = Math.min(frame.y + frame.h * 0.92, dock);
            const onStage = x0 > 12 && x1 < width - 12 && ny - h / 2 > header && ny + h / 2 < floor;
            const clear =
              x0 > words.left + copy.offsetWidth + 16 ||
              ny + h / 2 < words.top - 12 ||
              ny - h / 2 > words.top + copy.offsetHeight + 12;
            const alone = taken.every((t) => x0 > t.x1 || x1 < t.x0 || Math.abs(ny - t.y) > (h + t.h) / 2 + 8);
            return onStage && clear && alone ? { side, x0, x1 } : null;
          };
          const asked = note.side ?? "right";
          const other = asked === "left" ? "right" : "left";
          const place = fits(asked) ?? fits(other);
          if (place) taken.push({ x0: place.x0, x1: place.x1, y: ny, h });
          el.style.visibility = place ? "" : "hidden";
          el.dataset.side = place?.side ?? asked;
          el.style.left = `${nx}px`;
          el.style.top = `${ny}px`;
        });
      });
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(box);
    sizes.observe(root);

    // ---------- The visitor's hand on the lamp ----------
    const hand = { x: 0, y: 0, at: -1e9 };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "touch") Object.assign(hand, { x: e.clientX, y: e.clientY, at: performance.now() });
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) Object.assign(hand, { x: t.clientX, y: t.clientY, at: performance.now() });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    root.addEventListener("touchstart", onTouch, { passive: true });
    root.addEventListener("touchmove", onTouch, { passive: true });
    const onLost = () => setPlain(true);
    surface.addEventListener("webglcontextlost", onLost);

    // Only the step on stage has words.
    copies.forEach((el, i) => (el.style.opacity = i ? "0" : "1"));

    // ---------- One loop, only while the kitchen is on screen ----------
    let index = 0;
    let lit = 0;
    let level = 0;
    let full = 0;
    let held = 0;
    let x = 0.4;
    let y = 0.3;
    let settle = true;
    let last = 0;
    let frame = 0;
    let slow = 0;
    let counted = 0;
    let minute = -1;
    let idleFrom = 0;
    let covered = false;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const gap = last ? (now - last) / 1000 : 0.016;
      last = now;
      const dt = Math.min(gap, 0.05);

      // Slow graphics get fewer pixels instead of fewer frames.
      if (lit && now - lit > 2500 && gap < 0.25 && scale > 0.6) {
        counted += 1;
        if (gap > 0.0215) slow += 1;
        if (counted === 80) {
          if (slow > 40) {
            scale *= 0.8;
            measure();
          }
          counted = slow = 0;
        }
      }

      const middle = window.scrollY - top + height / 2;
      let next = 0;
      while (next < LAST && middle >= spans[next + 1]!.top) next += 1;
      const span = spans[next]!;
      const reach = height * 0.3;
      const rise = next === 0 ? 1 : smooth((middle - span.top) / reach);
      const set = next === LAST ? 1 : smooth((span.top + span.height - middle) / reach);
      const wanted = Math.min(rise, set);

      if (next !== index) {
        copies[index]!.style.opacity = "0";
        notes[index]!.forEach((el) => (el.style.opacity = "0"));
        index = next;
        level = 0;
        full = 0;
        settle = true;
        idleFrom = now;
        setActive(next);
      }
      const station = stations[index]!;
      const layout = layouts[index]!;
      const shape = layout.frame.w / layout.frame.h;
      [index, index + 1, index - 1].forEach((i) => {
        const s = stations[i];
        // The first photo gets the connection to itself.
        if (s && (i === index || lamp.has(station.key))) {
          lamp.load(s.key, photoUrl(s.key, Math.max(width, height) * (window.devicePixelRatio || 1) < 1900 && width < 820), mapUrl(s.key));
        }
      });

      const past = window.scrollY - top;
      const under = past > -header && past < total - header;
      if (under !== covered) {
        covered = under;
        root.toggleAttribute("data-covered", covered);
      }

      // ---------- Where the lamp goes ----------
      const path = station.path ?? station.notes.map((n) => n.at);
      const stops = path.map((p) => inFrame(p, layout)).filter(
        ([a, b]) => a > 0.04 && a < 0.98 && b * layout.frame.h > header && b < 0.95,
      );
      const beat = (now - idleFrom) / 3600;
      const from = stops[Math.floor(beat) % stops.length] ?? [0.5, 0.4];
      const to = stops[(Math.floor(beat) + 1) % stops.length] ?? from;
      const walk = smooth(((beat % 1) - 0.45) / 0.55);
      const idleX = (from[0] + (to[0] - from[0]) * walk) * shape - 0.07 + Math.sin(now / 1900) * 0.03;
      const idleY = from[1] + (to[1] - from[1]) * walk - 0.09 + Math.cos(now / 2300) * 0.025;

      // The stage is pinned except just before and just after the section.
      const slid = Math.min(past, 0) + Math.max(past - (total - height), 0);
      const handX = clamp((hand.x - layout.frame.x) / layout.frame.w, 0.1, 1) * shape;
      const handY = clamp((hand.y + slid - layout.frame.y) / layout.frame.h, 0, 1);
      held += ((now - hand.at < 3500 ? 1 : 0) - held) * ease(now - hand.at < 3500 ? 9 : 1.6, dt);
      const goalX = idleX + (handX - idleX) * held;
      const goalY = idleY + (handY - idleY) * held;
      const follow = settle ? 1 : ease(10, dt);
      settle = false;
      x += (goalX - x) * follow;
      y += (goalY - y) * follow;

      // ---------- How bright ----------
      const age = lit ? (now - lit) / 1000 : 0;
      const strike = smooth(age / 1.5) * (1 + 0.35 * Math.exp(-((age - 0.9) ** 2) / 0.04));
      const flicker = 1 + 0.025 * Math.sin(now / 97) * Math.sin(now / 231) + 0.03 * Math.sin(now / 610);
      level += (wanted * Math.min(strike, 1.2) - level) * ease(9, dt);
      const dawn = index === LAST ? smooth(((middle - span.top) / height - 0.78) / 0.55) : 0;
      full += (Math.max(dawn, lightsUp.current ? 1 : 0) - full) * ease(3.2, dt);

      const k = surface.width / width;
      const through = clamp((middle - span.top) / span.height);
      lamp.draw(station.key, {
        frame: { x: layout.frame.x * k, y: layout.frame.y * k, w: layout.frame.w * k, h: layout.frame.h * k },
        crop: layout.crop,
        fade: layout.fade,
        lamp: [x, y],
        radius: layout.radius * (0.45 + 0.55 * clamp(level)),
        color: station.light,
        gain: station.gain * flicker,
        relief: station.relief,
        flame: station.flame ?? [0, 0, 0, 0],
        level: clamp(level, 0, 1.2),
        full,
        tilt: [(x / shape - 0.5) * 0.016, (y - 0.5) * 0.012],
        push: 0.055 * through,
        time: now / 1000,
      });

      // ---------- Words that follow the light ----------
      const words = String(Math.round(smooth(wanted * 1.7) * 100) / 100);
      const copy = copies[index]!;
      if (copy.style.opacity !== words) copy.style.opacity = words;
      notes[index]!.forEach((el, n) => {
        const [nx, ny] = inFrame(station.notes[n]!.at, layout);
        const away = Math.hypot(nx * shape - x, ny - y);
        const seen = Math.max(smooth((0.36 - away) / 0.14), full) * smooth(level * 1.4 - 0.35);
        const value = String(Math.round(seen * 50) / 50);
        if (el.style.opacity !== value) el.style.opacity = value;
      });

      // ---------- The hours ----------
      let hour = DAY_START;
      for (let i = 1; i < LAST; i += 1) {
        const a = spans[i]!.top + spans[i]!.height / 2;
        const b = spans[i + 1]!.top + spans[i + 1]!.height / 2;
        const t = clamp((middle - a) / (b - a));
        if (t > 0) hour = stations[i]!.minutes + (stations[i + 1]!.minutes - stations[i]!.minutes) * t;
      }
      if (Math.floor(hour) !== minute) {
        minute = Math.floor(hour);
        clockText.textContent = clock(minute);
        mark.style.transform = `translateX(${(onRail(hour) * railWidth).toFixed(1)}px)`;
      }
    };

    const start = () => {
      if (frame || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    let near = false;
    const watch = new IntersectionObserver(([entry]) => {
      near = entry!.isIntersecting;
      if (near) return start();
      stop();
      covered = false;
      root.removeAttribute("data-covered");
    });
    watch.observe(root);
    const onVisibility = () => (document.hidden ? stop() : near && start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      watch.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      root.removeEventListener("touchstart", onTouch);
      root.removeEventListener("touchmove", onTouch);
      surface.removeEventListener("webglcontextlost", onLost);
      copies.forEach((el) => (el.style.opacity = ""));
      lamp.dispose();
    };
  }, [plain]);

  return (
    <section
      ref={section}
      className={`hands pal-grove${plain ? " is-plain" : ""}`}
      data-pal="grove"
      data-at={active === 0 ? "start" : active === LAST ? "end" : "day"}
    >
      <div ref={stage} className="hands-stage" data-quiet-cta>
        <canvas ref={canvas} className="hands-canvas" aria-hidden="true" />
        <div className="hands-notes" aria-hidden="true">
          {stations.map((s, i) =>
            s.notes.map((n) => (
              <span key={n.text} className="hands-note" data-note={i} data-side={n.side ?? "right"}>
                <span>{n.text}</span>
              </span>
            )),
          )}
        </div>

        <p className="hands-hint">
          <span className="hands-hint-mouse">Move your pointer to light the room.</span>
          <span className="hands-hint-touch">Drag a finger to light the room.</span> Scroll to start the day.
        </p>

        <div className="hands-dock">
          <span ref={time} className="hands-clock" aria-hidden="true">
            {clock(DAY_START)}
          </span>
          <nav className="hands-rail" aria-label="The day, hour by hour">
            <span className="hands-rail-track" aria-hidden="true">
              <span ref={marker} className="hands-rail-mark" />
            </span>
            <ol>
              {stations.slice(1).map((s, i) => (
                <li key={s.key} style={{ left: `${onRail(s.minutes) * 100}%` }}>
                  <a
                    href={`#${s.key}`}
                    aria-current={active === i + 1 ? "step" : undefined}
                    aria-label={`${s.label}, ${clock(s.minutes)}`}
                  >
                    <span>{s.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <button type="button" className="hands-switch" onClick={() => setLights((v) => !v)}>
            {lights ? "Lights down" : "Lights up"}
          </button>
        </div>
      </div>

      <ol className="hands-steps">
        {stations.map((s, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <li key={s.key} className="hands-step" data-step data-quiet-cta={i === 0 ? "" : undefined}>
              <span id={s.key} className="hands-anchor" />
              <figure className="hands-figure">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl(s.key, true)}
                  alt={s.photo.alt}
                  width={s.photo.width}
                  height={s.photo.height}
                  loading="lazy"
                  style={{ objectPosition: `${s.focus[0] * 100}% ${s.focus[1] * 100}%` }}
                />
              </figure>
              <div className="hands-copy" data-copy>
                <Heading {...(i === 0 ? { "data-hero-title": true } : {})}>{s.title}</Heading>
                <p {...(i === 0 ? { "data-hero-fade": true } : {})}>{s.body}</p>
                {/* The canvas says nothing to a screen reader; this does. */}
                <p className="hands-alt">{s.photo.alt}</p>
                {s.notes.length ? (
                  <ul className="hands-remarks">
                    {s.notes.map((n) => (
                      <li key={n.text}>{n.text}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
