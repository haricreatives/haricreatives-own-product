/**
 * What passes between two scenes, drawn over the page with see-through edges.
 * Positions are CSS pixels, y pointing down. Colours are linear until the end.
 */

const HEAD = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uAt;        // how far along, 0 to 1
uniform float uSway;      // how fast it moves, smoothed; positive is onwards
uniform float uStripe;
uniform sampler2D uNoise;
out vec4 outColor;

const vec3 LIGHT = vec3(-0.498, -0.594, 0.632);

// Smooth (B-spline) lookup, so nothing glossy shows the noise's own grid.
vec4 smoothNoise(vec2 p, float size) {
  vec2 st = p / size * 256.0 - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g1 = 1.0 - w0 - w1, g0 = w0 + w1;
  vec2 a = (i - 0.5 + w1 / g0) / 256.0;
  vec2 b = (i + 1.5 + w3 / g1) / 256.0;
  return (textureLod(uNoise, vec2(a.x, a.y), 0.0) * g0.x + textureLod(uNoise, vec2(b.x, a.y), 0.0) * g1.x) * g0.y
       + (textureLod(uNoise, vec2(a.x, b.y), 0.0) * g0.x + textureLod(uNoise, vec2(b.x, b.y), 0.0) * g1.x) * g1.y;
}
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
vec3 lightOn(vec3 n) {
  float key = max(dot(n, LIGHT), 0.0);
  vec3 sky = mix(vec3(0.50, 0.58, 0.78), vec3(0.90, 0.95, 1.06), n.z * 0.5 + 0.5);
  return (vec3(1.0, 0.965, 0.90) * key * 0.92 + sky * 0.42) / (vec3(1.0, 0.965, 0.90) * 0.581 + vec3(0.378, 0.399, 0.445));
}
// A tall window with a cross in it, seen in anything shiny.
float window(vec3 n) {
  vec3 r = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
  vec2 q = r.xy / max(r.z + 0.55, 0.05) - vec2(-0.5, -0.58);
  q = mat2(0.94, -0.34, 0.34, 0.94) * q;
  vec2 e = smoothstep(vec2(0.24, 0.30), vec2(0.14, 0.18), abs(q));
  vec2 bar = smoothstep(vec2(0.0), vec2(0.045), abs(q));
  return e.x * e.y * mix(0.35, 1.0, bar.x * bar.y);
}
void show(vec3 c, float alpha, float shade) {
  float most = max(max(c.r, c.g), c.b);
  if (most > 1.0) c = mix(c / most, vec3(1.0), 0.55 * (1.0 - 1.0 / most));
  c = max(c, 0.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  // The shadow falls on the page, so it is black that lets the page through.
  outColor = vec4(c * alpha, alpha + shade * (1.0 - alpha));
}
vec2 here() { return vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; }
`;

export const JAM = /* glsl */ `${HEAD}
const vec3 JAM = vec3(0.6239, 0.0144, 0.0666);

float lane;               // width of one stream
float fruit;              // size of a piece of fruit
float level, flow;        // where the sheet of jam has got to
float calm;               // 1 once it lies still
float broad;              // half the width of the jam at the last place asked about

// Distance to the edge of the jam; negative is inside.
float edge(vec2 p) {
  float come = clamp(uAt / 0.60, 0.0, 1.0);
  float k = lane * 0.15;
  // Streams run into each other: every one counts, the nearest the most.
  float sum = exp(-clamp((p.y - level - (smoothNoise(vec2(p.x, 70.0), 2600.0).r - 0.5) * lane * 1.6) / k, -40.0, 40.0));
  float widths = sum * lane * 0.5;
  float id = floor(p.x / lane);
  for (int i = -2; i <= 2; i++) {
    float c = id + float(i);
    float a = hash(c + 0.5), b = hash(c + 9.1), e = hash(c + 21.7);
    float x = (c + 0.5 + (a - 0.5) * 0.8) * lane;
    float r = lane * mix(0.15, 0.40, b * b);
    // Heavy streams run ahead, thin ones hang back.
    float lead = uRes.y * mix(0.05, 0.62, e * e) * smoothstep(0.0, 0.75, come) * mix(0.75, 1.1, b);
    float tip = level + lead;
    float down = clamp((p.y - level) / max(lead, lane * 1.4), 0.0, 1.0);
    float bulb = (p.y - tip + r * 0.6) / (r * 1.7);
    float wide = mix(1.35, 0.72, smoothstep(0.0, 0.55, down)) + 0.42 * exp(-bulb * bulb);
    x += sin(p.y * 0.009 + a * 6.0) * lane * 0.045;
    // Rounded along its middle too, or the shine would show a fold there.
    float girth = r * wide, soft = girth * 0.5;
    float d = length(vec3(p.x - x, max(p.y - tip + r, 0.0), soft)) - girth * 1.118;
    float much = exp(-clamp(d / k, -40.0, 40.0));
    sum += much;
    widths += much * girth * 0.618;
  }
  broad = widths / sum;
  return -k * log(sum);
}

float height(vec2 p) {
  float d = edge(p);
  float r = broad;
  float k = clamp(-d / r, 0.0, 1.0);
  float h = r * 1.08 * sqrt(1.0 - (1.0 - k) * (1.0 - k));
  // Pieces of fruit push up from below, rounded and close together, carried along.
  vec4 slow = smoothNoise(vec2(p.x, p.y - flow), 6000.0);
  vec2 q = mat2(0.86, 0.51, -0.51, 0.86) * vec2(p.x, p.y - flow) / fruit + (slow.rg - 0.5) * 3.0;
  vec2 id = floor(q);
  float bump = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(i, j);
    float a = hash(c.x + c.y * 57.3 + 4.0), b = hash(c.x * 31.7 + c.y + 8.0);
    vec2 v = q - c - 0.5 - 0.62 * (vec2(a, b) - 0.5);
    v = mat2(cos(a * 6.0), -sin(a * 6.0), sin(a * 6.0), cos(a * 6.0)) * v * vec2(1.0, 1.25);
    float o = max(0.0, 1.0 - dot(v, v) * 1.9);
    bump += o * o * (0.15 + 0.95 * b * b);
  }
  bump += (slow.r - 0.5) * 2.2;
  return h + bump * fruit * 0.34 * smoothstep(0.0, 1.0, k) * smoothstep(0.12, 0.42, r / lane) * (1.0 - calm);
}

void main() {
  vec2 p = here();
  lane = clamp(uRes.x / 10.0, 62.0, 420.0);
  fruit = max(lane * 0.95, 88.0);
  float come = clamp(uAt / 0.60, 0.0, 1.0);
  level = mix(-lane * 1.9, uRes.y + lane * 1.2, come * (0.35 + 0.65 * come));
  // Once it covers everything it slows down, lies flat, and is the next page.
  float after = clamp((uAt - 0.60) / 0.40, 0.0, 1.0);
  flow = level * 0.9 + uRes.y * 0.35 * (1.0 - (1.0 - after) * (1.0 - after));
  calm = smoothstep(0.0, 0.62, after);

  float d = edge(p);
  float alpha = smoothstep(0.7 / uDpr, -0.7 / uDpr, d);
  float shade = 0.0;
  if (alpha < 1.0) {
    float s = edge(p + LIGHT.xy * lane * 0.34);
    shade = 0.42 * smoothstep(lane * 0.14, -lane * 0.26, s);
  }
  if (alpha <= 0.0) { outColor = vec4(0.0, 0.0, 0.0, shade); return; }

  const float E = 1.5;
  float h = height(p);
  vec2 g = vec2(height(p + vec2(E, 0.0)), height(p + vec2(0.0, E))) - h;
  g /= E;
  g *= min(1.0, 2.6 / max(length(g), 0.001));
  vec3 n = normalize(vec3(-g, 1.0));

  float thick = smoothstep(0.0, 1.0, -d / (lane * 0.62));
  vec2 q = vec2(p.x, p.y - flow);
  float pulp = smoothNoise(q, 5200.0).g;
  // Light goes in on one side and comes out, redder, on the other.
  vec3 c = JAM * mix(1.0, mix(1.12, 0.50, thick * smoothstep(0.25, 0.75, pulp)), 1.0 - calm) * mix(vec3(1.0), lightOn(n), 0.9);
  float through = max(dot(normalize(vec3(g, 0.5)), vec3(LIGHT.xy, 0.0)), 0.0);
  c += vec3(0.95, 0.035, 0.05) * through * through * 0.60 * (1.0 - thick * 0.5);

  // Seeds, just under the surface.
  float size = lane * 0.52;
  vec2 cell = floor(q / size);
  float pick = hash(cell.x + cell.y * 57.3);
  if (pick < 0.34) {
    vec2 at = (cell + 0.25 + 0.5 * vec2(hash(pick * 91.0), hash(pick * 47.0))) * size;
    float turn = pick * 60.0;
    vec2 v = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (q - at) / (lane * 0.026);
    float seed = smoothstep(1.3, 0.4, length(v * vec2(1.0, 0.55)));
    c = mix(c, vec3(0.80, 0.33, 0.07) * (0.8 + 0.4 * v.x), seed * 0.62 * smoothstep(0.3, 0.8, thick) * (1.0 - calm));
  }

  vec3 mirror = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
  float gloss = 1.0 - calm;
  c += vec3(1.0, 0.94, 0.92) * window(n) * 0.95 * gloss;
  c += vec3(1.0, 0.72, 0.72) * pow(max(dot(mirror, LIGHT), 0.0), 26.0) * 0.30 * gloss;
  c += vec3(0.75, 0.82, 1.0) * pow(1.0 - n.z, 3.0) * 0.26 * gloss;
  show(c, alpha * mix(0.95, 1.0, smoothstep(0.0, 0.35, thick)) * (1.0 - smoothstep(0.55, 0.95, after)), shade);
}
`;

export const BLIND = /* glsl */ `${HEAD}
const vec3 WHITE = vec3(0.923, 0.947, 1.0);
const vec3 BLUE = vec3(0.397, 0.565, 1.0);
const vec3 RED = vec3(0.6239, 0.0144, 0.0666);

float hem;                // where the cloth ends, at this x
float slack;

float cloth(vec2 p) {
  float up = hem - p.y;
  // It hangs in soft lengths, and gathers above the bar while it comes down.
  // On a very wide screen everything about it is larger.
  float big = max(1.0, uRes.x / 1900.0);
  p /= big;
  up /= big;
  float h = smoothNoise(vec2(p.x * 1.5, up * 0.16 + 300.0), 3000.0).r * 46.0;
  h += (smoothNoise(vec2(p.x * 0.42 + 90.0, up * 1.25), 2400.0).g - 0.5) * 74.0 * slack * smoothstep(0.0, 60.0, up) * smoothstep(420.0, 60.0, up);
  return h * big;
}

void main() {
  vec2 p = here();
  float W = uRes.x, H = uRes.y;
  float bar = clamp(H * 0.034, 17.0, 44.0);
  float across = p.x / W - 0.5;

  float down = clamp(uAt / 0.485, 0.0, 1.0), up = clamp((uAt - 0.515) / 0.485, 0.0, 1.0);
  down = down * down * (3.0 - 2.0 * down);
  up = up * (0.42 + 0.58 * up);
  float ring = bar * 3.6;
  float y = up > 0.0 ? mix(H + ring, -ring, up) : mix(-ring, H + ring, down);
  float sway = clamp(uSway, -1.0, 1.0);
  hem = y + sway * across * H * 0.07 + (0.25 - across * across) * sway * -H * 0.10;
  slack = 0.35 + 0.9 * (1.0 - up) * smoothstep(1.0, 0.4, down) + abs(sway) * 0.5;

  float d = p.y - hem;
  float px = 0.7 / uDpr;
  float alpha = smoothstep(px, -px, d);
  // It hangs a hand away from the page.
  float shade = 0.40 * exp(-max(d, 0.0) / (bar * 2.2)) * smoothstep(-ring, bar * 2.0, hem);

  vec3 c = vec3(0.0);
  if (d < 1.0) {
    const float E = 2.0;
    float h = cloth(p);
    vec2 g = vec2(cloth(p + vec2(E, 0.0)), cloth(p + vec2(0.0, E))) - h;
    g /= E;
    vec3 n = normalize(vec3(-g * 1.5, 1.0));
    float x = p.x + g.x * 14.0;
    float w = fract(x / (2.0 * uStripe));
    float aa = 0.6 / (uDpr * uStripe);
    float stripe = smoothstep(0.5 - aa, 0.5 + aa, w) * smoothstep(1.0, 1.0 - aa, w);
    c = mix(WHITE, BLUE, stripe) * lightOn(n);
    // Woven, and there is morning behind it.
    c *= 0.985 + 0.03 * sin(p.x * 2.1) * sin((p.y - hem) * 2.1) * smoothstep(1.2, 1.6, uDpr);
    c *= mix(vec3(0.84, 0.87, 0.95), vec3(1.0, 0.985, 0.95), smoothstep(1.1, 0.1, length(vec2(across - 0.05, p.y / H - 0.42) * vec2(1.1, 1.0)) * 1.25));
    c *= 1.0 - 0.35 * smoothstep(bar * 2.4, bar, -d);
    // The bar in its hem.
    float r = -d / bar;
    if (r < 1.0) {
      float k = r * 2.0 - 1.0;
      vec3 m = normalize(vec3(0.0, -k * 0.95, sqrt(max(1.0 - k * k * 0.9, 0.02))));
      c = RED * lightOn(m) + vec3(1.0, 0.9, 0.9) * pow(max(dot(vec3(2.0 * m.z * m.xy, 2.0 * m.z * m.z - 1.0), LIGHT), 0.0), 18.0) * 0.35;
    }
  }

  // A baked ring to pull it by.
  float middle = y - sway * H * 0.025;
  float swing = sway * 0.9 + sin(uTime * 2.1) * 0.05;
  vec2 v = p - vec2(W * 0.5, middle);
  v = mat2(cos(swing), sin(swing), -sin(swing), cos(swing)) * v;
  float cord = max(abs(v.x) - bar * 0.075, max(-v.y, v.y - bar * 1.25));
  vec2 o = v - vec2(0.0, bar * 2.05);
  float round = length(o);
  float tube = bar * 0.34;
  float donut = abs(round - bar * 0.72) - tube;
  if (d > -1.0) {
    vec2 sh = o + LIGHT.xy * bar * 0.7;
    shade = max(shade, 0.34 * smoothstep(bar * 0.35, -bar * 0.25, abs(length(sh) - bar * 0.72) - tube));
    float on = smoothstep(px, -px, cord);
    c = mix(c, WHITE * 0.85, on);
    alpha = max(alpha, on);
    on = smoothstep(px, -px, donut);
    if (on > 0.0) {
      float k = clamp((round - bar * 0.72) / tube, -1.0, 1.0);
      vec3 m = normalize(vec3(o / max(round, 0.001) * k, sqrt(max(1.0 - k * k, 0.02))));
      vec3 bake = mix(vec3(0.62, 0.20, 0.03), vec3(0.90, 0.50, 0.14), smoothstep(0.35, 1.0, abs(k)));
      c = mix(c, bake * lightOn(m) + vec3(1.0, 0.9, 0.75) * window(m) * 0.5, on);
      alpha = max(alpha, on);
    }
  }
  show(c, alpha, clamp(shade, 0.0, 1.0));
}
`;
