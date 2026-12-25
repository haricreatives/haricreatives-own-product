"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { BASE_PATH } from "../../zone";
import type { RoomScene, TableState } from "./room-scene";
import {
  MAX_PARTY, clock, clockLong, dayLong, dayShort, fromKey, holds, nextDays, openSeatings, readReservations,
  roomTables, seatings, takenOn, toKey, writeReservations, type Reservation,
} from "./room-data";

type Status = "loading" | "intro" | "ready" | "flat";
type Plan = { date: string; time: number; party: number };

const INTRO_SEEN = "ember-room-intro";
const guests = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;
const nearest = (list: number[], wanted: number) =>
  list.reduce((best, t) => (Math.abs(t - wanted) < Math.abs(best - wanted) ? t : best), list[0] ?? wanted);

/** The date, time and party in the address (from the home page form), or tonight at about seven for two. */
function firstPlan(now: Date): Plan {
  const q = new URLSearchParams(window.location.search);
  const days = nextDays(now);
  const open = days.filter((d) => openSeatings(d, now).length > 0);
  const asked = q.get("date") ?? "";
  const date = open.includes(asked) ? asked : (open[0] ?? days[0]!);
  const [h = NaN, m = 0] = (q.get("time") || "19:00").split(":").map(Number);
  const time = nearest(openSeatings(date, now), Number.isFinite(h) ? h * 60 + m : 19 * 60);
  const party = Math.round(Number(q.get("party")));
  return { date, time, party: party >= 1 ? Math.min(MAX_PARTY, party) : 2 };
}

/**
 * The Room: pick an evening, then pick a table from the roof, the way you pick
 * a seat at the cinema. The 3D view is decoration on top of real controls:
 * every table is a <button>, so keyboard and screen readers get the same flow,
 * and without WebGL the tables simply become a list.
 */
export function RoomBooking() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const spots = useRef<(HTMLLIElement | null)[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const scene = useRef<RoomScene | null>(null);

  const [status, setStatus] = useState<Status>("loading");
  const [progress, setProgress] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [mine, setMine] = useState<Reservation[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [asked, setAsked] = useState<number | null>(null);
  const [name, setName] = useState("");

  // The server cannot know the visitor's date, so the plan starts in the browser.
  useEffect(() => {
    const t = new Date();
    setNow(t);
    setPlan(firstPlan(t));
    setMine(readReservations());
  }, []);

  const taken = useMemo(() => (plan ? takenOn(plan.date) : null), [plan]);

  const ownAt = useCallback(
    (table: number) => (plan ? mine.find((r) => r.table === table && holds(r, plan.date, plan.time)) : undefined),
    [mine, plan],
  );
  const states = useMemo<TableState[]>(
    () =>
      roomTables.map((t) => {
        const own = ownAt(t.id);
        return own ? { taken: true, label: own.name } : { taken: Boolean(plan && taken?.get(plan.time)?.has(t.id)), label: null };
      }),
    [ownAt, plan, taken],
  );
  const free = states.filter((s) => !s.taken).length;

  // ------------------------------------------------------------ the scene --
  const latest = useRef({ states, plan });
  latest.current = { states, plan };

  useEffect(() => {
    if (!plan || scene.current || !canvas.current) return;
    const abort = new AbortController();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let made: RoomScene | null = null;
    (async () => {
      try {
        const { createRoomScene, webglAvailable } = await import("./room-scene");
        if (!webglAvailable()) throw new Error("no webgl2");
        made = await createRoomScene(canvas.current!, [...spots.current] as HTMLElement[], {
          still,
          signal: abort.signal,
          onProgress: (p) => !abort.signal.aborted && setProgress(p),
        });
        if (abort.signal.aborted) return made.dispose();
        scene.current = made;
        const { states: s, plan: p } = latest.current;
        made.setTables(s, true);
        if (p) {
          made.setTime(p.time);
          made.setParty(p.party);
        }
        measure();
        const short = Boolean(sessionStorage.getItem(INTRO_SEEN)) || window.location.search.includes("date=");
        sessionStorage.setItem(INTRO_SEEN, "1");
        setStatus("intro");
        made.playIntro(() => setStatus("ready"), short);
      } catch (error) {
        if (abort.signal.aborted) return;
        console.warn("The Room: showing the flat list instead of the 3D view.", error);
        setStatus("flat");
      }
    })();
    return () => {
      abort.abort();
      made?.dispose();
      scene.current = null;
    };
    // The scene is built once, as soon as the first plan exists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(plan)]);

  /** Tell the camera which part of the screen the panels leave free. */
  const measure = useCallback(() => {
    const box = stage.current?.getBoundingClientRect();
    if (!box || !scene.current) return;
    const header = 68;
    const side = panel.current;
    if (side) {
      const wide = box.width >= 900;
      scene.current.setSafeArea(
        wide
          ? { top: header, bottom: 24, left: 0, right: side.offsetWidth + 40 }
          : { top: header - 8, bottom: side.offsetHeight, left: 0, right: 0 },
      );
    } else {
      scene.current.setSafeArea({ top: header, bottom: (dock.current?.offsetHeight ?? 0) + 6, left: 0, right: 0 });
    }
  }, []);

  useEffect(() => {
    const watch = new ResizeObserver(measure);
    [stage.current, dock.current, panel.current].forEach((el) => el && watch.observe(el));
    return () => watch.disconnect();
  }, [measure, chosen, plan]);

  useEffect(() => scene.current?.setTables(states), [states]);
  useEffect(() => {
    if (plan) scene.current?.setTime(plan.time);
  }, [plan]);
  useEffect(() => {
    if (plan) scene.current?.setParty(plan.party);
  }, [plan]);

  // Bring the chosen day and time into their strips when those scroll sideways.
  useEffect(() => {
    dock.current?.querySelectorAll<HTMLInputElement>("input:checked").forEach((input) => {
      const strip = input.closest("fieldset")!;
      const label = input.parentElement!;
      strip.scrollTo({ left: label.offsetLeft - strip.offsetLeft - (strip.clientWidth - label.offsetWidth) / 2 });
    });
  }, [plan]);

  // -------------------------------------------------------------- actions --
  const change = (next: Partial<Plan>) => {
    if (!plan || !now) return;
    const merged = { ...plan, ...next };
    if (next.date) merged.time = nearest(openSeatings(next.date, now), plan.time);
    scene.current?.skipIntro();
    setAsked(null);
    setPlan(merged);
  };

  const choose = (index: number) => {
    const s = states[index];
    if (!s) return;
    if (s.taken && !s.label) {
      setAsked(index);
      return;
    }
    setAsked(null);
    setChosen(index);
  };

  const leave = useCallback(() => {
    setChosen((was) => {
      if (was !== null) requestAnimationFrame(() => spots.current[was]?.querySelector("button")?.focus({ preventScroll: true }));
      return null;
    });
  }, []);

  // Move the camera after the panel has been laid out, so it knows the free space.
  const wasChosen = useRef<number | null>(null);
  useEffect(() => {
    const before = wasChosen.current;
    wasChosen.current = chosen;
    if (before === chosen) return;
    measure();
    if (chosen !== null) {
      scene.current?.toTable(chosen);
      heading.current?.focus({ preventScroll: true });
    } else scene.current?.toRoof();
  }, [chosen, measure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      scene.current?.skipIntro();
      leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leave]);

  const save = (list: Reservation[]) => {
    setMine(list);
    writeReservations(list);
  };
  const reserve = (e: React.FormEvent) => {
    e.preventDefault();
    const who = name.trim();
    if (!plan || chosen === null || !who) return;
    save([...mine, { ...plan, table: roomTables[chosen]!.id, name: who }]);
    heading.current?.focus({ preventScroll: true });
  };
  const cancel = (r: Reservation) => save(mine.filter((x) => x !== r));

  // ----------------------------------------------------------------- view --
  const table = chosen === null ? null : roomTables[chosen]!;
  const own = table ? ownAt(table.id) : undefined;
  const upcoming = mine[mine.length - 1];
  const askedTable = asked === null ? null : roomTables[asked]!;
  const nextFree =
    askedTable && plan && now && taken
      ? openSeatings(plan.date, now).find((t) => t > plan.time && !taken.get(t)?.has(askedTable.id))
      : undefined;

  return (
    <div className={`hall is-${status}${chosen !== null ? " is-close" : ""}`} ref={stage}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hall-poster" src={`${BASE_PATH}/room/poster.webp`} alt="" />
      <canvas className="hall-canvas" ref={canvas} aria-hidden="true" />
      <div className="hall-shade" aria-hidden="true" />

      <h1 className="hall-title">The Room</h1>

      {status === "loading" ? (
        <div className="hall-loading" role="status">
          <span>Setting the tables</span>
          <span className="hall-bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </span>
        </div>
      ) : null}
      {status === "intro" ? (
        <button type="button" className="hall-skip" onClick={() => scene.current?.skipIntro()}>
          Skip to the tables
        </button>
      ) : null}

      <ul className="hall-spots" aria-label="Tables" inert={chosen !== null || status === "loading"}>
        {roomTables.map((t, i) => {
          const s = states[i]!;
          const word = s.label ? "your reservation" : s.taken ? "reserved" : "free";
          return (
            <li key={t.id} ref={(el) => void (spots.current[i] = el)} className={`hall-spot is-${s.label ? "mine" : s.taken ? "taken" : "free"}`}>
              <button
                type="button"
                aria-label={`Table ${t.id}, ${t.place}, ${word}${plan ? ` at ${clockLong(plan.time)}` : ""}`}
                onClick={() => choose(i)}
                onPointerEnter={(e) => e.pointerType !== "touch" && scene.current?.setHover(i)}
                onPointerLeave={() => scene.current?.setHover(null)}
                onFocus={() => scene.current?.setHover(i)}
                onBlur={() => scene.current?.setHover(null)}
              >
                <span className="hall-spot-ring" aria-hidden="true" />
                <span className="hall-spot-no" aria-hidden="true">{t.id}</span>
                <span className="hall-spot-tag" aria-hidden="true">
                  <strong>Table {t.id}</strong>
                  <span>{t.place}</span>
                  <em>{s.label ? "Yours" : s.taken ? "Reserved" : "Free"}</em>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="hall-dock" ref={dock} inert={chosen !== null}>
        <div className="hall-dock-top">
          <p className="hall-status" role="status">
            {!plan ? (
              "Finding tonight's tables"
            ) : askedTable ? (
              <>
                Table {askedTable.id} is taken at {clockLong(plan.time)}.{" "}
                {nextFree ? (
                  <button type="button" className="hall-link" onClick={() => change({ time: nextFree })}>
                    It is free at {clockLong(nextFree)}
                  </button>
                ) : (
                  "It stays taken for the evening."
                )}
              </>
            ) : (
              <>
                <strong>{free} of {roomTables.length} tables free</strong> on {dayShort(plan.date)} at {clockLong(plan.time)}
              </>
            )}
          </p>
          {upcoming ? (
            <button
              type="button"
              className="hall-link hall-mine"
              onClick={() => {
                change({ date: upcoming.date, party: upcoming.party });
                setPlan({ date: upcoming.date, time: upcoming.time, party: upcoming.party });
                setChosen(roomTables.findIndex((t) => t.id === upcoming.table));
              }}
            >
              See your table
            </button>
          ) : null}
        </div>

        {plan && now ? (
          <div className="hall-dock-row">
            <fieldset className="hall-days">
              <legend>Day</legend>
              {nextDays(now).map((key) => {
                const d = fromKey(key);
                const closed = seatings(d).length === 0;
                const off = openSeatings(key, now).length === 0;
                return (
                  <label key={key} className="hall-day" title={closed ? "Closed on Mondays" : undefined}>
                    <input type="radio" name="day" checked={plan.date === key} disabled={off} onChange={() => change({ date: key })} aria-label={dayLong(key) + (closed ? ", closed" : "")} />
                    <span aria-hidden="true">
                      <small>{key === toKey(now) ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
                      {d.getDate()}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <fieldset className="hall-times">
              <legend>Time</legend>
              {openSeatings(plan.date, now).map((t) => {
                const left = roomTables.filter((x) => !taken?.get(t)?.has(x.id) && !mine.some((r) => r.table === x.id && holds(r, plan.date, t))).length;
                return (
                  <label key={t} className="hall-time">
                    <input type="radio" name="time" checked={plan.time === t} onChange={() => change({ time: t })} aria-label={`${clockLong(t)}, ${left} tables free`} />
                    <span aria-hidden="true">
                      {clock(t)}
                      <small>{left ? `${left} free` : "Full"}</small>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <Party value={plan.party} onChange={(party) => change({ party })} />
          </div>
        ) : (
          <div className="hall-dock-row is-empty" aria-hidden="true" />
        )}
      </div>

      {table && plan ? (
        <section className="hall-panel" ref={panel} aria-labelledby="hall-table">
          <button type="button" className="hall-back" onClick={leave}>
            <ArrowLeft size={16} aria-hidden /> All tables
          </button>
          <h2 id="hall-table" ref={heading} tabIndex={-1}>
            {own ? `Reserved for ${own.name}` : `Table ${table.id}`}
          </h2>
          <p className="hall-place">
            {own ? `Table ${table.id}, ${table.place}. ${dayLong(own.date)} at ${clockLong(own.time)}, ${guests(own.party)}.` : `${table.place[0]!.toUpperCase()}${table.place.slice(1)}. ${table.note}`}
          </p>

          {own ? (
            <>
              <p className="hall-demo">
                This is a demo. Ember &amp; Oak is a fictional restaurant, so nothing was sent and no real table is held. The
                reservation is saved in this browser only.
              </p>
              <div className="hall-actions">
                <button type="button" className="btn btn-primary" onClick={leave}>
                  Back to the room
                </button>
                <button type="button" className="hall-link" onClick={() => cancel(own)}>
                  Cancel reservation
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={reserve}>
              <dl className="hall-facts">
                <div>
                  <dt>When</dt>
                  <dd>
                    {dayLong(plan.date)}, {clockLong(plan.time)}
                  </dd>
                </div>
                <div>
                  <dt>Guests</dt>
                  <dd>
                    <Party value={plan.party} onChange={(party) => change({ party })} compact />
                  </dd>
                </div>
              </dl>
              {plan.party === MAX_PARTY ? <p className="hall-hint">Each table seats four. For a bigger party, reserve a second one.</p> : null}
              <label className="field">
                <span>Name for the table</span>
                <input type="text" name="name" autoComplete="given-name" maxLength={24} required value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <button type="submit" className="btn btn-primary hall-submit">
                Reserve table {table.id}
              </button>
              <p className="hall-demo">A demo for a fictional restaurant. Nothing is sent and no real table is held.</p>
            </form>
          )}
        </section>
      ) : null}
    </div>
  );
}

function Party({ value, onChange, compact }: { value: number; onChange: (n: number) => void; compact?: boolean }) {
  return (
    <div className={`hall-party${compact ? " is-compact" : ""}`} role="group" aria-label="Guests">
      <button type="button" aria-label="One guest fewer" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={16} aria-hidden />
      </button>
      <span aria-live="polite">{guests(value)}</span>
      <button type="button" aria-label="One more guest" disabled={value >= MAX_PARTY} onClick={() => onChange(value + 1)}>
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
