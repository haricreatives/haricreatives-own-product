"use client";

import { useEffect, useId, useState, type Ref } from "react";
import { BOX_SIZE } from "@/data/pastries";
import { dayKey, longDay, openDays, slots } from "@/data/hours";
import type { Packed } from "./counter";

/** How each place turns whatever is put in it, so a full box looks packed by hand. */
const TURNS = [-8, 6, -4, 9, -10, 4];

interface Props {
  ref: Ref<HTMLDivElement>;
  packed: Packed[];
  closed: boolean;
  over: boolean;
  onTakeOut: (key: number) => void;
  onLid: (closed: boolean) => void;
  onEmpty: () => void;
}

export function Box({ ref, packed, closed, over, onTakeOut, onLid, onEmpty }: Props) {
  const id = useId();
  const [now, setNow] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [missing, setMissing] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => setNow(new Date()), [closed]);
  const days = now ? openDays(now, 4) : [];
  const chosen = days.find((d) => dayKey(d) === day) ?? days[0];
  const times = chosen && now ? slots(chosen, now) : [];
  const chosenTime = times.includes(time) ? time : times[0];
  const left = BOX_SIZE - packed.length;

  const again = () => {
    setDone(false);
    setName("");
    setMissing(false);
    onEmpty();
  };

  return (
    <aside className="box-side" id="box" aria-label="Your box">
      <div className={`box${closed ? " is-closed" : ""}${over ? " is-over" : ""}`} ref={ref}>
        <ul className="box-tray">
          {Array.from({ length: BOX_SIZE }, (_, i) => {
            const x = packed[i];
            return (
              <li key={i} className="box-place">
                {x && (
                  <button
                    type="button"
                    disabled={closed}
                    aria-label={`Take out the ${x.pastry.name.toLowerCase()}`}
                    onClick={() => onTakeOut(x.key)}
                  >
                    <img
                      key={x.key}
                      src={x.pastry.image}
                      alt=""
                      data-flight={x.key}
                      draggable={false}
                      style={{ "--w": x.pastry.cm, rotate: `${TURNS[i]}deg` } as React.CSSProperties}
                    />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <div className="box-lid" aria-hidden={!closed}>
          <div className="box-lid-in" />
          <div className="box-lid-out">
            <div className="box-label">
              <p className="box-brand">Overslept</p>
              <label htmlFor={`${id}-name`}>This box is for</label>
              <input
                id={`${id}-name`}
                value={name}
                maxLength={18}
                autoComplete="given-name"
                placeholder="Your name"
                disabled={!closed || done}
                aria-invalid={missing}
                aria-describedby={missing ? `${id}-missing` : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  setMissing(false);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {!closed && (
        <div className="box-foot">
          <p>
            {left === BOX_SIZE
              ? "It’s empty. There is room for six."
              : left
                ? `Room for ${left} more. Press one to take it out.`
                : "That’s six. It won’t take any more."}
          </p>
          <button
            type="button"
            className="btn btn-jam"
            disabled={!packed.length}
            onClick={(e) => {
              onLid(true);
              // This button goes away. From the keyboard, carry on at the label as soon as it shows.
              if (!e.detail) setTimeout(() => document.getElementById(`${id}-name`)?.focus(), 260);
            }}
          >
            Close the lid
          </button>
        </div>
      )}

      {closed && !done && (
        <form
          className="box-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) {
              setMissing(true);
              document.getElementById(`${id}-name`)?.focus();
              return;
            }
            setDone(true);
          }}
        >
          {missing && (
            <p className="error" id={`${id}-missing`} role="alert">
              Write a name on the lid, so we know whose it is.
            </p>
          )}
          <div className="fields">
            <div className="field">
              <label htmlFor={`${id}-day`}>Pick it up on</label>
              <select
                id={`${id}-day`}
                value={chosen ? dayKey(chosen) : ""}
                onChange={(e) => setDay(e.target.value)}
              >
                {days.map((d) => (
                  <option key={dayKey(d)} value={dayKey(d)}>
                    {longDay(d)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field field-short">
              <label htmlFor={`${id}-time`}>At</label>
              <select id={`${id}-time`} value={chosenTime ?? ""} onChange={(e) => setTime(e.target.value)}>
                {times.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="row">
            <button type="submit" className="btn btn-jam">
              Keep it for me
            </button>
            <button type="button" className="btn btn-line" onClick={() => onLid(false)}>
              Open it again
            </button>
          </div>
        </form>
      )}

      {done && chosen && (
        <div className="box-form" role="status">
          <p className="h3">
            {name.trim()}’s box, {longDay(chosen)}, {chosenTime}
          </p>
          <p>
            This is where a real bakery would start packing. Overslept is made up, so nothing has been ordered
            and nobody has been woken.
          </p>
          <button type="button" className="btn btn-line" onClick={again}>
            Pack another box
          </button>
        </div>
      )}
    </aside>
  );
}
