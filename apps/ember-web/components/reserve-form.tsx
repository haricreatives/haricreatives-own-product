"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MAX_PARTY, clockLong, dayLong, nextDays, openSeatings } from "@/components/room/room-data";

/**
 * The first half of a reservation: when, and for how many. The second half,
 * choosing the table itself, happens in The Room, which reads these three
 * answers from the address.
 */
export function ReserveForm() {
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState(0);
  const [party, setParty] = useState(2);

  // Dates depend on the visitor's clock, so they are filled in after mount.
  const days = now ? nextDays(now).filter((d) => openSeatings(d, now).length > 0) : [];
  const times = now && date ? openSeatings(date, now) : [];

  const pickDate = (next: string, today: Date) => {
    const open = openSeatings(next, today);
    setDate(next);
    setTime((was) => open.reduce((a, b) => (Math.abs(b - (was || 1140)) < Math.abs(a - (was || 1140)) ? b : a), open[0] ?? 1140));
  };

  useEffect(() => {
    const today = new Date();
    setNow(today);
    const first = nextDays(today).find((d) => openSeatings(d, today).length > 0);
    if (first) pickDate(first, today);
  }, []);

  return (
    <form
      className="reserve-form"
      onSubmit={(event) => {
        event.preventDefault();
        const at = `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
        router.push(date ? `/room?date=${date}&time=${at}&party=${party}` : "/room");
      }}
    >
      <label className="field">
        <span>Date</span>
        <select name="date" value={date} disabled={!now} onChange={(e) => now && pickDate(e.target.value, now)}>
          {days.map((d) => (
            <option key={d} value={d}>
              {dayLong(d)}
            </option>
          ))}
        </select>
      </label>
      <div className="reserve-row">
        <label className="field">
          <span>Time</span>
          <select name="time" value={time} disabled={!now} onChange={(e) => setTime(Number(e.target.value))}>
            {times.map((t) => (
              <option key={t} value={t}>
                {clockLong(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Guests</span>
          <select name="party" value={party} onChange={(e) => setParty(Number(e.target.value))}>
            {Array.from({ length: MAX_PARTY }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n === 1 ? "1 guest" : `${n} guests`}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button type="submit" className="btn btn-primary reserve-submit">
        Choose your table
      </button>
      <p className="reserve-fineprint">
        Concept demo: nothing is sent and no real table is held.
      </p>
    </form>
  );
}
