"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BOX_SIZE, pastries, type Pastry } from "@/data/pastries";
import { Passage } from "@/components/stage/passage";
import { Risen } from "@/components/stage/risen";
import { stage } from "@/components/stage/stage";
import { useCue } from "@/components/stage/use-cue";
import { Box } from "./box";

export interface Packed {
  key: number;
  pastry: Pastry;
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Counter() {
  const [packed, setPacked] = useState<Packed[]>([]);
  const [closed, setClosed] = useState(false);
  const [over, setOver] = useState(false);
  const [said, setSaid] = useState("");
  const [shopping, setShopping] = useState(false);
  const shelf = useRef<HTMLUListElement>(null);
  const key = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const flight = useRef<{ key: number; from: DOMRect } | null>(null);
  const full = packed.length >= BOX_SIZE;
  const root = useRef<HTMLElement>(null);
  useCue(root);
  useCue(shelf, ".pastry");

  const add = (pastry: Pastry, from: DOMRect) => {
    if (closed) {
      setSaid("The lid is on. Open the box first.");
      return;
    }
    if (full) {
      setSaid("The box is full. Take something out first.");
      return;
    }
    key.current += 1;
    flight.current = { key: key.current, from };
    setPacked([...packed, { key: key.current, pastry }]);
    const left = BOX_SIZE - packed.length - 1;
    setSaid(`${pastry.name} is in the box. ${left ? `Room for ${left} more.` : "The box is full."}`);
  };

  // The piece that was just added travels from the counter to its place.
  useLayoutEffect(() => {
    const f = flight.current;
    flight.current = null;
    if (!f || still()) return;
    for (const img of document.querySelectorAll<HTMLElement>(`[data-flight="${f.key}"]`)) {
      const to = img.getBoundingClientRect();
      if (!to.width || to.bottom < 0 || to.top > innerHeight) continue;
      const x = f.from.left + f.from.width / 2 - (to.left + to.width / 2);
      const y = f.from.top + f.from.height / 2 - (to.top + to.height / 2);
      const turn = getComputedStyle(img).rotate;
      img.animate(
        [
          { translate: `${x}px ${y}px`, scale: String(f.from.width / to.width), rotate: "0deg" },
          { translate: "0 0", scale: "1", rotate: turn === "none" ? "0deg" : turn },
        ],
        { duration: 520, easing: "cubic-bezier(.3,.9,.3,1)" },
      );
    }
  }, [packed]);

  // On a small screen the box is far below the shelf, so a strip of it stays in
  // reach for as long as you are at the shelf and the box itself is out of sight.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setShopping(!!seen.get(shelf.current!) && !seen.get(box.current!));
    });
    watch.observe(shelf.current!);
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  const strip = shopping && packed.length > 0 && !closed;

  return (
    <Passage
      hold={150}
      over={58}
      from="#ffd95a"
      to="#cf2049"
      gone={0.61}
      onTravel={(t) => stage.veil?.show("jam", t)}
    >
      <section className="counter" id="counter" data-cue="" ref={root}>
        <div className="counter-head">
          <h2 className="h2">
            <Risen>Fill a box</Risen>
          </h2>
          <p>
            Seven things on the counter, all shown at the same scale, and six places to put them.{" "}
            <span className="for-mouse">Drag them over or press Add.</span>
            <span className="for-touch">Press Add, or just tap the one you want.</span>
          </p>
        </div>

        <div className="counter-body">
          <ul className="shelf" ref={shelf}>
            {pastries.map((p) => (
              <Item
                key={p.id}
                pastry={p}
                count={packed.filter((x) => x.pastry.id === p.id).length}
                onAdd={add}
                onDrag={(x, y) => setOver(inside(box.current, x, y))}
                onDrop={(x, y, from) => {
                  setOver(false);
                  const hit = inside(box.current, x, y);
                  if (hit) add(p, from);
                  return hit && !closed && !full;
                }}
              />
            ))}
          </ul>

          <Box
            ref={box}
            packed={packed}
            closed={closed}
            over={over && !closed && !full}
            onTakeOut={(k) => {
              const gone = packed.find((x) => x.key === k);
              setPacked(packed.filter((x) => x.key !== k));
              if (gone) setSaid(`${gone.pastry.name} is back on the counter.`);
            }}
            onLid={setClosed}
            onEmpty={() => {
              setPacked([]);
              setClosed(false);
              setSaid("");
            }}
          />
        </div>

        <div className={`tray-bar${strip ? " is-in" : ""}`}>
          <ul>
            {Array.from({ length: BOX_SIZE }, (_, i) => {
              const x = packed[i];
              return (
                <li key={x?.key ?? `empty-${i}`}>
                  {x && <img src={x.pastry.image} alt="" data-flight={x.key} draggable={false} />}
                </li>
              );
            })}
          </ul>
          <a className="btn btn-berry" href="#box">
            {full ? "Close the box" : "See the box"}
          </a>
        </div>
        <p className="sr-only" role="status">
          {said}
        </p>
      </section>
    </Passage>
  );
}

function inside(el: HTMLElement | null, x: number, y: number) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return x > r.left && x < r.right && y > r.top && y < r.bottom;
}

function Item({
  pastry,
  count,
  onAdd,
  onDrag,
  onDrop,
}: {
  pastry: Pastry;
  count: number;
  onAdd: (p: Pastry, from: DOMRect) => void;
  onDrag: (x: number, y: number) => void;
  /** Says whether the box took it. */
  onDrop: (x: number, y: number, from: DOMRect) => boolean;
}) {
  const img = useRef<HTMLImageElement>(null);
  const grab = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const release = (e: React.PointerEvent, dropped: boolean) => {
    const g = grab.current;
    const el = img.current;
    grab.current = null;
    if (!g || !el) return;
    if (!g.moved) {
      if (dropped) onAdd(pastry, el.getBoundingClientRect());
      return;
    }
    const from = el.getBoundingClientRect();
    const at = el.style.translate;
    el.style.translate = "";
    el.classList.remove("is-held");
    const taken = dropped && onDrop(e.clientX, e.clientY, from);
    if (!taken && !still()) {
      el.animate([{ translate: at }, { translate: "0 0" }], {
        duration: 380,
        easing: "cubic-bezier(.3,.9,.3,1)",
      });
    }
  };

  return (
    <li className={`pastry pastry-${pastry.id}`}>
      <div className="pastry-plate">
        <img
          ref={img}
          src={pastry.image}
          width={pastry.width}
          height={pastry.height}
          alt=""
          loading="lazy"
          draggable={false}
          style={{ "--w": pastry.cm } as React.CSSProperties}
          onPointerDown={(e) => {
            // Touch scrolls the page, so dragging is for a mouse or a pen. A tap still adds.
            if (e.button > 0) return;
            grab.current = { x: e.clientX, y: e.clientY, moved: false };
            if (e.pointerType !== "touch") e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const g = grab.current;
            if (!g || e.pointerType === "touch") return;
            const x = e.clientX - g.x;
            const y = e.clientY - g.y;
            if (!g.moved && Math.hypot(x, y) < 6) return;
            g.moved = true;
            e.currentTarget.classList.add("is-held");
            e.currentTarget.style.translate = `${x}px ${y}px`;
            onDrag(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => release(e, true)}
          onPointerCancel={(e) => release(e, false)}
        />
      </div>
      <h3 className="h3">{pastry.name}</h3>
      <p>{pastry.about}</p>
      <button
        type="button"
        className="btn btn-small btn-berry"
        aria-label={`Add ${pastry.one} to the box`}
        onClick={() => img.current && onAdd(pastry, img.current.getBoundingClientRect())}
      >
        Add{count > 0 && <span className="pastry-count"> ({count} in the box)</span>}
      </button>
    </li>
  );
}
