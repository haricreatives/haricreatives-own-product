// Tables, seatings and availability for The Room.
//
// Ember & Oak is a fictional concept, so availability is made up here from a
// fixed recipe (same date, time and table always give the same answer). A
// reservation is only written to this browser's localStorage.

export type RoomTable = {
  id: number;
  /** Metres from the middle of the room; +x right, +y towards the hearth. */
  x: number;
  y: number;
  /** Degrees off square, as placed in the 3D model. */
  turn: number;
  place: string;
  note: string;
};

/** Clockwise from the top left as you look down. Positions match tools/room/build_room.py. */
export const roomTables: RoomTable[] = [
  { id: 1, x: -3.75, y: 2.85, turn: 3, place: "by the tall window", note: "Evening light early, candlelight late. The hearth is a few steps away." },
  { id: 2, x: 0, y: 2.95, turn: -2, place: "in front of the hearth", note: "The warmest table in the room. You can hear the logs shift." },
  { id: 3, x: 3.75, y: 2.85, turn: 4, place: "in the hearth corner", note: "Beside the stacked oak, with the fire off to your left." },
  { id: 4, x: 5.8, y: -0.1, turn: -3, place: "beside the wine wall", note: "Tucked against the bottles, away from the door." },
  { id: 5, x: 3.75, y: -3.0, turn: 2, place: "by the sideboard", note: "The quiet corner, with a long view across the room." },
  { id: 6, x: 0, y: -3.1, turn: -4, place: "facing the fire", note: "Far enough for the heat to be gentle, with the hearth straight ahead." },
  { id: 7, x: -3.75, y: -3.0, turn: -3, place: "near the door", note: "First table as you come in, and the easiest one to get up from." },
  { id: 8, x: -5.8, y: -0.1, turn: 3, place: "between the windows", note: "Set against the brick, with a window on either side." },
];

export const MAX_PARTY = 4;

const pad = (n: number) => String(n).padStart(2, "0");
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (key: string) => {
  const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Seatings in minutes after midnight. They follow the hours in data/ember.ts. */
export function seatings(date: Date): number[] {
  const day = date.getDay();
  if (day === 1) return []; // Monday: the fire rests
  const first = day === 0 ? 16 * 60 : day >= 5 ? 17 * 60 : 17 * 60 + 30;
  const count = day >= 5 ? 7 : 6;
  return Array.from({ length: count }, (_, i) => first + i * 45);
}

export const clock = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  return `${((h + 11) % 12) + 1}:${pad(minutes % 60)}`;
};
export const clockLong = (minutes: number) => `${clock(minutes)} ${minutes >= 720 ? "pm" : "am"}`;

export const dayLong = (key: string) =>
  fromKey(key).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export const dayShort = (key: string) =>
  fromKey(key).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" }).replace(",", "");

/** The next two weeks, starting today. */
export function nextDays(now: Date, count = 14): string[] {
  return Array.from({ length: count }, (_, i) =>
    toKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)),
  );
}

/** Seatings that can still be chosen: none on Mondays, none already past. */
export function openSeatings(key: string, now: Date): number[] {
  const all = seatings(fromKey(key));
  if (key !== toKey(now)) return all;
  const minutes = now.getHours() * 60 + now.getMinutes();
  return all.filter((t) => t > minutes + 15);
}

function random(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/**
 * Sample bookings for one evening: for every seating, the ids already taken.
 * A party keeps its table for two seatings (90 minutes), and the middle of the
 * evening fills first. One table is always left free.
 */
export function takenOn(key: string): Map<number, Set<number>> {
  const date = fromKey(key);
  const times = seatings(date);
  const weekend = date.getDay() >= 5;
  const taken = new Map(times.map((t) => [t, new Set<number>()] as const));
  for (const table of roomTables) {
    const rnd = random(`${key}/${table.id}`);
    rnd();
    for (let i = 0; i < times.length; ) {
      const time = times[i]!;
      const later = times[i + 1];
      const rush = Math.exp(-(((time - 19.5 * 60) / 95) ** 2));
      if (rnd() < (weekend ? 0.13 : 0.08) + rush * (weekend ? 0.24 : 0.17)) {
        taken.get(time)!.add(table.id);
        if (later) taken.get(later)!.add(table.id);
        i += 2;
      } else i += 1;
    }
  }
  taken.forEach((set, t) => {
    if (set.size === roomTables.length) set.delete(1 + Math.floor(random(`${key}@${t}`)() * roomTables.length));
  });
  return taken;
}

// ------------------------------------------------------------- reservations --
export type Reservation = { date: string; time: number; table: number; party: number; name: string };

const STORE = "ember-room-reservations";

export function readReservations(): Reservation[] {
  try {
    const list = JSON.parse(localStorage.getItem(STORE) ?? "[]") as Reservation[];
    const today = toKey(new Date());
    return Array.isArray(list) ? list.filter((r) => r && typeof r.table === "number" && r.date >= today) : [];
  } catch {
    return [];
  }
}

export function writeReservations(list: Reservation[]) {
  try {
    localStorage.setItem(STORE, JSON.stringify(list));
  } catch {
    // Private mode or storage off: the reservation simply lasts until reload.
  }
}

/** Two bookings clash when they are on the same table less than 90 minutes apart. */
export const holds = (r: Reservation, date: string, time: number) =>
  r.date === date && Math.abs(r.time - time) < 90;
