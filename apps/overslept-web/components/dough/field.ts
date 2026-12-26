/**
 * Turns letters into dough.
 *
 * Each letter is drawn once, flat, then inflated (see inflate.ts). A straight
 * stroke becomes exactly a half-round roll, and where strokes meet the dough bulges, which
 * is what a real shaped piece does. Every letter is inflated twice, once as cut
 * and once a little fatter, so it can rise from the first to the second.
 */

import { inflate } from "./inflate";

export interface Glyph {
  ch: string;
  /** Left edge and baseline, in CSS pixels inside the canvas. */
  x: number;
  baseline: number;
  /** Font size in CSS pixels. */
  size: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Level {
  w: number;
  h: number;
  data: Float32Array;
}

export interface Field {
  /** Where the field sits on the canvas, in CSS pixels. */
  rect: Rect;
  /** r: height as cut, g: height risen, b: distance to the edge (inside > 0). */
  shape: Level;
  /** The same dough with a cloth laid over it, at a quarter of the size. */
  drape: Level;
  /** How far the risen outline sits outside the cut one, in CSS pixels. */
  grow: number;
  /** Tallest point, in CSS pixels, and where it is. */
  top: number;
  peak: { x: number; y: number };
  /** Font size and lowest baseline of the text it was made from. */
  size: number;
  baseline: number;
}

interface Piece {
  /** Offset of the piece's box from the pen position, in field pixels. */
  left: number;
  top: number;
  w: number;
  h: number;
  cut: Float32Array;
  risen: Float32Array;
  dist: Float32Array;
}

const INF = 1e20;
/** How much of the growth a piece has already made before it starts to rise. */
const CUT = 0.4;
const pieces = new Map<string, Piece>();

/** Exact distance transform of one row or column (Felzenszwalb & Huttenlocher). */
function edt1d(
  grid: Float64Array,
  offset: number,
  stride: number,
  length: number,
  f: Float64Array,
  v: Uint16Array,
  z: Float64Array,
) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  f[0] = grid[offset]!;
  for (let q = 1, k = 0, s = 0; q < length; q++) {
    f[q] = grid[offset + q * stride]!;
    const q2 = q * q;
    do {
      const r = v[k]!;
      s = (f[q]! - f[r]! + q2 - r * r) / (q - r) / 2;
    } while (s <= z[k]! && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < length; q++) {
    while (z[k + 1]! < q) k++;
    const r = v[k]!;
    const qr = q - r;
    grid[offset + q * stride] = f[r]! + qr * qr;
  }
}

function edt(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const z = new Float64Array(n + 1);
  const v = new Uint16Array(n);
  for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
  for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
}

/** Signed distance to the outline, positive inside, from an antialiased mask. */
function signedDistance(alpha: Uint8ClampedArray, w: number, h: number) {
  const outer = new Float64Array(w * h);
  const inner = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i * 4 + 3]! / 255;
    if (a === 1) {
      inner[i] = INF;
    } else if (a === 0) {
      outer[i] = INF;
    } else {
      const d = 0.5 - a;
      outer[i] = d > 0 ? d * d : 0;
      inner[i] = d < 0 ? d * d : 0;
    }
  }
  edt(outer, w, h);
  edt(inner, w, h);
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = Math.sqrt(inner[i]!) - Math.sqrt(outer[i]!);
  return out;
}

/** Inflates one letter in three steps, so a slow phone can breathe in between. */
function* kneadPiece(
  ch: string,
  family: string,
  size: number,
  grow: number,
): Generator<undefined, Piece | null> {
  const key = `${family}|${ch}|${size.toFixed(2)}|${grow.toFixed(2)}`;
  const known = pieces.get(key);
  if (known) return known;

  const canvas = document.createElement("canvas");
  let ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const font = `${size}px ${family}`;
  ctx.font = font;
  const m = ctx.measureText(ch);
  const pad = Math.ceil(grow) + 5;
  const left = Math.floor(-m.actualBoundingBoxLeft) - pad;
  const top = Math.floor(-m.actualBoundingBoxAscent) - pad;
  const w = Math.ceil(m.actualBoundingBoxRight) + pad - left;
  const h = Math.ceil(m.actualBoundingBoxDescent) + pad - top;
  if (w <= 2 * pad || h <= 2 * pad) return null;
  canvas.width = w;
  canvas.height = h;
  ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.font = font;
  ctx.fillText(ch, -left, -top);

  const dist = signedDistance(ctx.getImageData(0, 0, w, h).data, w, h);
  yield;
  // Even unrisen dough has rounder edges than the type it was cut from.
  // Both reach a little past the outline, which the distance alone then trims
  // smoothly; otherwise the grid's steps would show along the edge.
  const cut = inflate(dist, w, h, -grow * CUT - 1.5);
  yield;
  const risen = inflate(dist, w, h, -grow - 1.5);
  const piece: Piece = { left, top, w, h, dist, cut, risen };
  if (pieces.size > 160) pieces.clear();
  pieces.set(key, piece);
  return piece;
}

function makePiece(ch: string, family: string, size: number, grow: number) {
  const work = kneadPiece(ch, family, size, grow);
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
}

/** Highest value within `r` cells, one axis at a time. */
function spread(src: Float32Array, w: number, h: number, r: number) {
  const pass = (from: Float32Array, stepIn: number, stepAcross: number, n: number, rows: number) => {
    const to = new Float32Array(from.length);
    for (let row = 0; row < rows; row++) {
      const base = row * stepAcross;
      for (let i = 0; i < n; i++) {
        let best = 0;
        const end = Math.min(n - 1, i + r);
        for (let j = Math.max(0, i - r); j <= end; j++) {
          const v = from[base + j * stepIn]!;
          if (v > best) best = v;
        }
        to[base + i * stepIn] = best;
      }
    }
    return to;
  };
  return pass(pass(src, 1, w, w, h), w, 1, h, w);
}

/** Three box blurs, which is as good as a Gaussian here. */
function blur(src: Float32Array, w: number, h: number, r: number) {
  const pass = (from: Float32Array, stepIn: number, stepAcross: number, n: number, rows: number) => {
    const to = new Float32Array(from.length);
    const scale = 1 / (2 * r + 1);
    for (let row = 0; row < rows; row++) {
      const base = row * stepAcross;
      let sum = 0;
      for (let j = 0; j <= r && j < n; j++) sum += from[base + j * stepIn]!;
      for (let i = 0; i < n; i++) {
        to[base + i * stepIn] = sum * scale;
        if (i + r + 1 < n) sum += from[base + (i + r + 1) * stepIn]!;
        if (i - r >= 0) sum -= from[base + (i - r) * stepIn]!;
      }
    }
    return to;
  };
  let out = src;
  for (let k = 0; k < 3; k++) out = pass(pass(out, 1, w, w, h), w, 1, h, w);
  return out;
}

const DRAPE = 4;

/** The risen outline sits this far outside the cut one, in ems. */
const GROW = 0.015;

/**
 * Field pixels per em. The shape is smooth, so large letters need fewer than
 * they have on screen, and never more than 300. Going up in steps lets a window
 * be resized without inflating every letter anew.
 */
export const detail = (size: number) =>
  Math.min(300, Math.ceil(Math.max(Math.min(size, 150), size * 0.78) / 30) * 30);

/** Inflates the letters one by one, letting the page breathe in between. */
export async function prepare(glyphs: Glyph[], family: string, fixed?: number) {
  for (const { ch, size } of glyphs) {
    if (!ch.trim()) continue;
    const em = fixed ?? detail(size);
    const work = kneadPiece(ch, family, em, em * GROW);
    while (!work.next().done) await new Promise((next) => setTimeout(next));
    await new Promise((next) => setTimeout(next));
  }
}

export function buildField(glyphs: Glyph[], family: string, fixed?: number): Field | null {
  const size = Math.max(...glyphs.map((g) => g.size), 1);
  const em = fixed ?? detail(size);
  const scale = em / size;
  const grow = size * GROW;
  const margin = size * 0.32;

  const placed: { piece: Piece; x: number; y: number }[] = [];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const g of glyphs) {
    if (!g.ch.trim()) continue;
    const piece = makePiece(g.ch, family, em, em * GROW);
    if (!piece) continue;
    const x = Math.round(g.x * scale) + piece.left;
    const y = Math.round(g.baseline * scale) + piece.top;
    placed.push({ piece, x, y });
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + piece.w);
    y1 = Math.max(y1, y + piece.h);
  }
  if (!placed.length) return null;

  const m = Math.ceil(margin * scale);
  x0 -= m;
  y0 -= m;
  const w = Math.ceil((x1 + m - x0) / DRAPE) * DRAPE;
  const h = Math.ceil((y1 + m - y0) / DRAPE) * DRAPE;

  const data = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) data[i * 4 + 2] = -m;
  let top = 0;
  let peak = 0;
  for (const { piece, x, y } of placed) {
    for (let j = 0; j < piece.h; j++) {
      const row = (y - y0 + j) * w + (x - x0);
      for (let i = 0; i < piece.w; i++) {
        const from = j * piece.w + i;
        const to = (row + i) * 4;
        // Two pieces that touch stay two pieces: the higher one wins, and the
        // crease between them is where they meet.
        const cut = piece.cut[from]! / scale;
        const risen = piece.risen[from]! / scale;
        const dist = piece.dist[from]! / scale;
        if (cut > data[to]!) data[to] = cut;
        if (risen > data[to + 1]!) data[to + 1] = risen;
        if (dist > data[to + 2]!) data[to + 2] = dist;
        if (risen > top) {
          top = risen;
          peak = row + i;
        }
      }
    }
  }

  const dw = w / DRAPE;
  const dh = h / DRAPE;
  let cloth: Float32Array = new Float32Array(dw * dh);
  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      let best = 0;
      for (let j = 0; j < DRAPE; j++) {
        for (let i = 0; i < DRAPE; i++) {
          const v = data[((y * DRAPE + j) * w + x * DRAPE + i) * 4 + 1]!;
          if (v > best) best = v;
        }
      }
      cloth[y * dw + x] = best;
    }
  }
  const reach = Math.max(1, Math.round((size * scale * 0.05) / DRAPE));
  cloth = blur(spread(cloth, dw, dh, reach), dw, dh, reach);

  return {
    rect: { x: x0 / scale, y: y0 / scale, w: w / scale, h: h / scale },
    shape: { w, h, data },
    drape: { w: dw, h: dh, data: cloth },
    grow,
    top,
    peak: { x: (x0 + (peak % w)) / scale, y: (y0 + Math.floor(peak / w)) / scale },
    size,
    baseline: Math.max(...glyphs.map((g) => g.baseline)),
  };
}

/** Reads where the browser has put each character of an element. */
export function readGlyphs(el: HTMLElement, origin: DOMRect): Glyph[] {
  const style = getComputedStyle(el);
  const size = parseFloat(style.fontSize);
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [];
  ctx.font = `${size}px ${style.fontFamily}`;
  const ascent = ctx.measureText("H").fontBoundingBoxAscent;
  const out: Glyph[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      if (!box.width) continue;
      out.push({
        ch: node.data[i]!,
        x: box.left - origin.left,
        baseline: box.top - origin.top + ascent,
        size,
      });
    }
  }
  return out;
}
