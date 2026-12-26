/**
 * Inflates a flat shape: solves ∇²u = -1 inside its outline with u = 0 on the
 * edge, and takes sqrt(2u). `dist` is the distance to the outline, positive
 * inside; everything further inside than `edge` takes part.
 */
export function inflate(dist: Float32Array, w: number, h: number, edge: number) {
  const depth = new Float32Array(w * h);
  for (let i = 0; i < depth.length; i++) depth[i] = Math.max(0, dist[i]! - edge);
  const u = solve(depth, w, h, 1);
  for (let i = 0; i < u.length; i++) u[i] = Math.sqrt(Math.max(0, 2 * u[i]!));
  return u;
}

/**
 * A letter is wide, and news of its edge travels one cell a round. So it is
 * first solved at half the size, and that at half again, until it is only a few
 * cells deep; then each larger grid needs no more than a little tidying.
 */
function solve(depth: Float32Array, w: number, h: number, cell: number): Float32Array {
  const u = new Float32Array(w * h);
  const inside: number[] = [];
  let deepest = 1;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const d = depth[y * w + x]!;
      if (d <= 0) continue;
      inside.push(y * w + x);
      if (d > deepest) deepest = d;
    }
  }
  const cells = Int32Array.from(inside);
  const steps = deepest / cell;
  // Whoever is half the size takes a quarter of the time, so the real work is done there.
  let rounds = cell === 1 ? 10 : Math.round(steps * 1.2) + 10;
  let push = cell === 1 ? 1.6 : 2 / (1 + Math.sin(Math.PI / (2 * steps + 2)));

  if (steps > 9) {
    const cw = (w >> 1) + 2;
    const ch = (h >> 1) + 2;
    const half = new Float32Array(cw * ch);
    for (let y = 0; y * 2 < h; y++) {
      for (let x = 0; x * 2 < w; x++) half[y * cw + x] = depth[y * 2 * w + x * 2]!;
    }
    const c = solve(half, cw, ch, cell * 2);
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k]!;
      const x = i % w;
      const y = (i - x) / w;
      const j = (y >> 1) * cw + (x >> 1);
      const right = x & 1;
      const below = y & 1 ? cw : 0;
      u[i] = (c[j]! + c[j + right]! + c[j + below]! + c[j + below + right]!) * 0.25;
    }
  } else {
    for (let k = 0; k < cells.length; k++) u[cells[k]!] = depth[cells[k]!]! ** 2 * 0.5;
    rounds = Math.round(steps * 4) + 20;
  }

  if (cell === 1 && steps <= 9) push = 2 / (1 + Math.sin(Math.PI / (2 * steps + 2)));

  const own = cell * cell;
  for (let r = 0; r < rounds; r++) {
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k]!;
      const next = (u[i - 1]! + u[i + 1]! + u[i - w]! + u[i + w]! + own) * 0.25;
      u[i] = u[i]! + push * (next - u[i]!);
    }
  }
  return u;
}
