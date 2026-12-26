/** Overslept opens at eleven, Wednesday to Sunday. Everything runs on the visitor's own clock. */

export const OPENS = 11;
export const CLOSES = 18;
const OPEN_DAYS = [3, 4, 5, 6, 0];

export const isOpenDay = (d: Date) => OPEN_DAYS.includes(d.getDay());

const at = (d: Date, hour: number, minute = 0) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute);

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const clock = (d: Date) =>
  `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export const longDay = (d: Date) =>
  d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export function nextOpening(now: Date) {
  for (let i = 0; i < 8; i++) {
    const day = addDays(now, i);
    const opens = at(day, OPENS);
    if (isOpenDay(day) && opens > now) return opens;
  }
  return at(now, OPENS);
}

export function isOpen(now: Date) {
  const h = now.getHours();
  return isOpenDay(now) && h >= OPENS && h < CLOSES;
}

function wait(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  // Hard spaces, so a time never breaks across two lines.
  if (!h) return `${m}\u00a0min`;
  return m ? `${h}\u00a0h\u00a0${m}\u00a0min` : `${h}\u00a0h`;
}

/** What the bakery is doing right now. */
export function status(now: Date) {
  if (isOpen(now)) {
    const left = Math.round((at(now, CLOSES).getTime() - now.getTime()) / 60000);
    return {
      open: true,
      mood: "We’re up, and the door is open.",
      next: `Doors close in ${wait(left)}.`,
      blind: 0,
    };
  }
  const opens = nextOpening(now);
  const minutes = Math.ceil((opens.getTime() - now.getTime()) / 60000);
  const today = dayKey(opens) === dayKey(now);
  const tomorrow = dayKey(opens) === dayKey(addDays(now, 1));
  const next =
    minutes < 20 * 60
      ? `Doors open in ${wait(minutes)}.`
      : `Doors open ${tomorrow ? "tomorrow" : `on ${opens.toLocaleDateString("en-GB", { weekday: "long" })}`} at eleven.`;
  let mood = "We’ve gone home. The dough has gone to bed.";
  if (today && now.getHours() >= 9) mood = "We’re up. The ovens are on.";
  else if (today) mood = "We’re still in bed.";
  else if (!isOpenDay(now)) mood = "It’s our lie-in day.";
  // The blind over the shop window goes up over the last three hours.
  return { open: false, mood, next, blind: Math.min(1, 0.25 + (minutes / 180) * 0.75) };
}

/** Half-hour slots that can still be made on a day. */
export function slots(day: Date, now: Date) {
  const out: string[] = [];
  for (let m = OPENS * 60; m <= CLOSES * 60 - 30; m += 30) {
    const slot = at(day, Math.floor(m / 60), m % 60);
    if (slot.getTime() - now.getTime() > 45 * 60000) out.push(clock(slot));
  }
  return out;
}

export function openDays(now: Date, count: number, from = 0) {
  const out: Date[] = [];
  for (let i = from; out.length < count && i < 60; i++) {
    const day = addDays(now, i);
    if (isOpenDay(day) && slots(day, now).length) out.push(day);
  }
  return out;
}
