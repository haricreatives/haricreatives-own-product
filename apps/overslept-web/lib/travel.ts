/**
 * Scrolling as a value. The page scrolls the way the browser wants; what is
 * drawn follows it with a little weight, so a mouse wheel's steps never show.
 */

interface Traveller {
  read: () => number;
  write: (value: number) => void;
  /** Where it is, and where it is going. */
  at: number;
  to: number;
}

const all = new Set<Traveller>();
let raf = 0;
let last = 0;
let jump = true;

function tick(time: number) {
  const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016);
  last = time;
  for (const t of all) t.to = t.read();
  let busy = false;
  for (const t of all) {
    const gap = t.to - t.at;
    if (!gap) continue;
    const next = jump || Math.abs(gap) < 0.0004 ? t.to : t.at + gap * (1 - Math.exp(-dt * 8));
    t.at = next;
    t.write(next);
    if (next !== t.to) busy = true;
  }
  jump = false;
  raf = busy ? requestAnimationFrame(tick) : 0;
  if (!raf) last = 0;
}

const go = () => {
  raf ||= requestAnimationFrame(tick);
};

/** Calls `write` whenever the number from `read` moves. */
export function travel(read: () => number, write: (value: number) => void) {
  if (!all.size) {
    addEventListener("scroll", go, { passive: true });
    addEventListener("resize", go);
  }
  const me: Traveller = { read, write, at: NaN, to: NaN };
  me.at = me.to = read();
  write(me.at);
  all.add(me);
  return () => {
    all.delete(me);
    if (all.size) return;
    removeEventListener("scroll", go);
    removeEventListener("resize", go);
  };
}

/** After a jump to another place there is nothing to follow. */
export function arrive() {
  jump = true;
  go();
}
