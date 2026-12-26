"use client";

import { useRef, useState } from "react";
import { Risen } from "@/components/stage/risen";
import { useCue } from "@/components/stage/use-cue";
import { clock, status } from "@/data/hours";
import { asset } from "@/zone";
import { useNow } from "./use-now";

const WEEK = [
  ["Monday", "Closed"],
  ["Tuesday", "Closed"],
  ["Wednesday", "11:00 to 18:00"],
  ["Thursday", "11:00 to 18:00"],
  ["Friday", "11:00 to 18:00"],
  ["Saturday", "11:00 to 18:00"],
  ["Sunday", "11:00 to 18:00"],
] as const;

export function Opening() {
  const now = useNow();
  const [peek, setPeek] = useState(false);
  const s = now ? status(now) : null;
  const today = now ? (now.getDay() + 6) % 7 : -1;
  const root = useRef<HTMLElement>(null);
  const seen = useCue(root);
  // The shop's own blind follows once you are standing in front of it.
  const down = s && seen ? s.blind : 1;

  return (
    <section className="opening" id="opening" data-cue="" ref={root}>
      <div className="opening-text">
        <h2 className="h2">
          <Risen>We open at eleven</Risen>
        </h2>
        <p className="opening-now">
          {s && now ? (
            <>
              It’s {clock(now)} where you are. {s.mood} <strong>{s.next}</strong>
            </>
          ) : (
            "Wednesday to Sunday, until six or until the trays are empty."
          )}
        </p>
        <table className="hours">
          <caption className="sr-only">Opening hours</caption>
          <tbody>
            {WEEK.map(([day, hours], i) => (
              <tr key={day} className={i === today ? "is-today" : undefined}>
                <th scope="row">
                  {day}
                  {i === today && <span> (today)</span>}
                </th>
                <td>{hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="shop" style={{ "--down": peek ? Math.min(down, 0.2) : down } as React.CSSProperties}>
        <div className="shop-glass">
          <img
            src={asset("/images/brioche.webp")}
            width={439}
            height={1000}
            alt="A plaited brioche loaf"
            loading="lazy"
          />
          <img
            src={asset("/images/sourdough.webp")}
            width={821}
            height={900}
            alt="A dark sourdough loaf"
            loading="lazy"
          />
          <div className="shop-blind" aria-hidden />
        </div>
        <div className="shop-sill">
          <p>
            {s?.open
              ? "The blind is up. These two don’t fit in a box; bring a bag."
              : "The blind goes up as eleven gets closer."}
          </p>
          {!s?.open && (
            <button
              type="button"
              className="btn btn-line btn-small"
              aria-pressed={peek}
              onClick={() => setPeek(!peek)}
            >
              {peek ? "Let it down" : "Have a peek"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
