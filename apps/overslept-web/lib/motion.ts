/** Whether the page may move: the visitor allows it and the browser can draw it. */
export const filmOn = () => document.documentElement.dataset.film === "on";

export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
/** How far `v` has come between two marks, 0 to 1. */
export const between = (v: number, from: number, to: number) => clamp((v - from) / (to - from));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

export interface Shot {
  /** Runs what is left in a moment. */
  hurry: () => void;
  stop: () => void;
}

/** Calls `frame` with the seconds passed until `length` is over. */
export function shoot(length: number, frame: (seconds: number) => void, done?: () => void): Shot {
  let at = 0;
  let last = 0;
  let pace = 1;
  let raf = requestAnimationFrame(function tick(time: number) {
    // After a pause, such as another tab, carry on from the same place.
    at = Math.min(length, at + Math.min(0.05, last ? (time - last) / 1000 : 0) * pace);
    last = time;
    frame(at);
    if (at < length) raf = requestAnimationFrame(tick);
    else done?.();
  });
  return {
    hurry: () => (pace = Math.max(pace, (length - at) / 0.5)),
    stop: () => cancelAnimationFrame(raf),
  };
}
