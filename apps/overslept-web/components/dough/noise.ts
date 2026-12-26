/**
 * A tile of noise that repeats without a seam.
 * r: soft lumps, g: soft lumps (another set), b: clumped specks, a: white noise.
 */

export const NOISE_SIZE = 256;

function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Quintic-smoothed value noise with `cells` cells across the tile. */
function layer(out: Float32Array, cells: number, gain: number, rand: () => number) {
  const n = NOISE_SIZE;
  const grid = Float32Array.from({ length: cells * cells }, rand);
  const at = new Int32Array(n);
  const next = new Int32Array(n);
  const mix = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = (i / n) * cells;
    const c = Math.floor(v);
    const f = v - c;
    at[i] = c;
    next[i] = (c + 1) % cells;
    mix[i] = f * f * f * (f * (f * 6 - 15) + 10);
  }
  for (let y = 0; y < n; y++) {
    const r0 = at[y]! * cells;
    const r1 = next[y]! * cells;
    const fy = mix[y]!;
    for (let x = 0; x < n; x++) {
      const a = at[x]!;
      const b = next[x]!;
      const fx = mix[x]!;
      const top = grid[r0 + a]! + (grid[r0 + b]! - grid[r0 + a]!) * fx;
      const low = grid[r1 + a]! + (grid[r1 + b]! - grid[r1 + a]!) * fx;
      out[y * n + x] = out[y * n + x]! + (top + (low - top) * fy) * gain;
    }
  }
}

function lumps(first: number, octaves: number, falloff: number, rand: () => number) {
  const out = new Float32Array(NOISE_SIZE * NOISE_SIZE);
  let gain = 1;
  for (let o = 0; o < octaves; o++) {
    layer(out, first << o, gain, rand);
    gain *= falloff;
  }
  let min = Infinity;
  let max = -Infinity;
  for (const v of out) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  for (let i = 0; i < out.length; i++) out[i] = (out[i]! - min) / (max - min);
  return out;
}

let tile: Float32Array | null = null;

/** Made once, for every picture on the page. */
export const makeNoise = () => (tile ??= knit());

function knit() {
  const rand = random(11);
  const a = lumps(4, 4, 0.42, rand);
  const b = lumps(6, 4, 0.55, rand);
  const c = lumps(16, 4, 0.8, rand);
  const out = new Float32Array(NOISE_SIZE * NOISE_SIZE * 4);
  for (let i = 0; i < a.length; i++) {
    out[i * 4] = a[i]!;
    out[i * 4 + 1] = b[i]!;
    out[i * 4 + 2] = c[i]!;
    out[i * 4 + 3] = rand();
  }
  return out;
}
