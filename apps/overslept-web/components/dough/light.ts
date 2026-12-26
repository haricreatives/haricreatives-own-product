/** The light in the room. Every number eases on its own, so any two can blend. */
export interface Light {
  /** Towards the light; z is up out of the page. */
  dir: [number, number, number];
  /** Colour of the light itself, and of the air where it does not reach. */
  key: [number, number, number];
  air: [number, number, number];
  /** The window it falls through: centre (0 to 1), how much it shows, its size. */
  beam: [number, number, number, number];
  /** Heat from an oven below. */
  glow: number;
}

/** Everything comes out at exactly its own colour in this one. */
export const DAY: Light = {
  dir: [-0.52, -0.62, 0.66],
  key: [1, 0.965, 0.9],
  air: [1, 1, 1],
  beam: [0.62, 0.4, 0, 1.1],
  glow: 0,
};
/** Late morning behind thin curtains. */
export const DROWSY: Light = {
  dir: [-0.62, -0.5, 0.56],
  key: [1.14, 1.01, 0.86],
  air: [0.97, 0.99, 1.06],
  beam: [0.42, 0.44, 0.36, 1.3],
  glow: 0,
};
export const MOON: Light = {
  dir: [-0.5, -0.66, 0.46],
  key: [0.62, 0.8, 1.2],
  air: [0.15, 0.18, 0.34],
  beam: [0.2, 0.3, 0.94, 0.8],
  glow: 0,
};
export const SUNRISE: Light = {
  dir: [-0.86, -0.3, 0.4],
  key: [1.75, 1.18, 0.66],
  air: [0.66, 0.64, 0.8],
  beam: [0.3, 0.34, 0.8, 1.05],
  glow: 0,
};
export const OVEN: Light = {
  dir: [-0.3, -0.5, 0.7],
  key: [0.14, 0.11, 0.1],
  air: [0.2, 0.15, 0.19],
  beam: [0.5, 0.5, 0, 1],
  glow: 1,
};

const mixAll = <T extends number[]>(a: T, b: T, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as T;

export const blend = (a: Light, b: Light, t: number): Light => ({
  dir: mixAll(a.dir, b.dir, t),
  key: mixAll(a.key, b.key, t),
  air: mixAll(a.air, b.air, t),
  beam: mixAll(a.beam, b.beam, t),
  glow: a.glow + (b.glow - a.glow) * t,
});

export const same = (a: Light, b: Light) =>
  Math.abs(a.glow - b.glow) < 0.002 &&
  (["dir", "key", "air", "beam"] as const).every((k) => a[k].every((v, i) => Math.abs(v - b[k][i]!) < 0.002));
