/**
 * The scene is a height map seen from straight above: a sheet and a pillow,
 * letters of dough lying on them, and a blanket drawn over their feet. Heights
 * and positions are all in CSS pixels, y pointing down the page.
 *
 * It is drawn in steps, so that nothing is worked out twice:
 *   BED     sheet and pillow heights. Only again when the size or the camera changes.
 *   RELIEF  dough and blanket heights, every frame.
 *   LIGHT   colour, light and shadow, read from the two maps above.
 */

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;

uniform vec2 uRes;        // canvas size
uniform float uDpr;
uniform float uTime;
uniform vec4 uRect;       // where the letters are: x, y, w, h
uniform float uGrow;      // how much wider a risen letter is
uniform float uTop;       // tallest dough
uniform float uTexel;     // one texel of the letter map
uniform float uBreath;
uniform float uRise;      // 0 cut, 1 fully risen
uniform float uEdge;      // where the blanket's top edge lies
uniform float uCuff;      // height of the turned-down part
uniform float uBunch;     // folds pushed together while it slides
uniform float uUnroll;    // extra length of the turned-down part
uniform vec3 uCam;        // the point in the middle of the picture, and how near we are
uniform float uKick;      // the wobble after a jolt
uniform vec4 uPillow;     // centre and half size
uniform sampler2D uShape;
uniform sampler2D uDrape;
uniform sampler2D uDent;
uniform sampler2D uNoise;

// A place in the picture, and the same place in the bed.
vec2 seen() { return vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; }
vec2 here() { return uCam.xy + (seen() - uRes * 0.5) / uCam.z; }
vec4 noise(vec2 p, float size) { return textureLod(uNoise, p / size, 0.0); }

// On a very wide screen the cloth is nearer too, or its folds look like paper.
#define BIG max(1.0, uRes.x / 1900.0)

// Smooth (B-spline) lookup, so stretched maps show no facets.
vec4 smoothTex(sampler2D t, vec2 uv) {
  vec2 size = vec2(textureSize(t, 0));
  vec2 st = uv * size - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (i - 0.5 + w1 / g0) / size;
  vec2 b = (i + 1.5 + w3 / g1) / size;
  return (textureLod(t, vec2(a.x, a.y), 0.0) * g0.x + textureLod(t, vec2(b.x, a.y), 0.0) * g1.x) * g0.y
       + (textureLod(t, vec2(a.x, b.y), 0.0) * g0.x + textureLod(t, vec2(b.x, b.y), 0.0) * g1.x) * g1.y;
}

vec4 noiseSoft(vec2 p, float size) { return smoothTex(uNoise, p / size); }

// Neighbours breathe a little out of step, and rise and bake left to right.
float along(vec2 p) { return clamp((p.x - uRect.x) / uRect.z, 0.0, 1.0); }
float wave(float amount, vec2 p) {
  return smoothstep(0.0, 1.0, clamp(amount * 1.7 - along(p) * 0.7, 0.0, 1.0));
}
float breath(vec2 p) { return uBreath * sin(uTime * 1.25 - p.x * 0.0052 - p.y * 0.004) + uKick * cos(along(p) * 9.0); }

`;

export const VERTEX = /* glsl */ `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FOLDS = /* glsl */ `
// Folds in cloth run along lines, so they follow the contours of slow noise.
float folds(vec2 p, float size) {
  float n = noiseSoft(p, size).r;
  float a = (n - 0.42) * 15.0, b = (n - 0.6) * 11.0;
  return exp(-a * a) + 0.7 * exp(-b * b);
}
`;

/** r: sheet, g: pillow, b: distance to the pillow's edge (inside > 0). */
export const BED = /* glsl */ `${HEAD}${FOLDS}
out vec4 outBed;

float sheet(vec2 p) {
  vec2 q = vec2(p.x * 0.8 + p.y * 0.5, p.y * 0.9 - p.x * 0.35);
  return (folds(q, 2100.0 * BIG) * 9.0 + noiseSoft(p, 900.0 * BIG).g * 7.0) * BIG;
}

// One long pillow behind everybody's head; inside is positive.
float pillow(vec2 p, out float inside) {
  vec2 half2 = uPillow.zw;
  vec2 q = p - uPillow.xy;
  // Pillows pull in along the sides and stick out at the corners.
  vec2 u = clamp(q / half2, -1.0, 1.0);
  vec2 pinch = half2 * vec2(1.0) - vec2(0.022 * half2.x, 0.10 * half2.y) * (1.0 - u.yx * u.yx);
  float r = half2.y * 0.20;
  vec2 k = abs(q) - pinch + r;
  inside = r - length(max(k, 0.0)) - min(max(k.x, k.y), 0.0);
  vec2 f = 1.0 - clamp((pinch - abs(q)) / (half2.y * vec2(0.95, 0.80)), 0.0, 1.0);
  vec2 full = sqrt(1.0 - f * f);
  float h = full.x * full.y * half2.y * 0.30;
  // Creases run in from the edge.
  float edge = 1.0 - smoothstep(0.0, half2.y * 0.8, inside);
  float crease = noiseSoft(vec2(q.x, q.y * 0.25) + 300.0, 620.0 * BIG).r - 0.5;
  h += (crease * 17.0 * edge + (folds(p + 90.0, 1500.0 * BIG) - 0.4) * 7.0) * BIG * smoothstep(0.0, 14.0 * BIG, inside);
  // Piping round the seam.
  float thin = 5.0 * BIG;
  float cord = inside / thin - 1.0;
  return h * smoothstep(6.0, 15.0, inside / BIG) + thin * sqrt(max(0.0, 1.0 - cord * cord));
}

void main() {
  vec2 p = here();
  float inside;
  float h = pillow(p, inside);
  outBed = vec4(sheet(p), h, clamp(inside, -80.0, 80.0), 1.0);
}
`;

/** r: dough, g: distance to its outline, b: blanket, a: distance below its edge. */
export const relief = (blanket: boolean) => /* glsl */ `${HEAD}${blanket ? FOLDS : ""}
out vec4 outRelief;

float dent(vec2 p) { return smoothTex(uDent, p / uRes).r; }

float dough(vec2 p, out float sd) {
  vec4 s = smoothTex(uShape, (p - uRect.xy) / uRect.zw);
  float rise = wave(uRise, p);
  // It goes up a bit too far, and settles.
  rise += 0.42 * rise * sin(rise * 3.1416);
  float b = breath(p);
  sd = s.b + uGrow * mix(0.4, 1.0, rise) + b * uGrow * 0.3;
  float h = mix(s.r * 0.86, s.g, rise);
  h *= 1.0 + b * 0.1;
  // Resting dough settles: it is a little flatter on top than a balloon.
  h -= h * h / uTop * mix(0.26, 0.10, rise);
  h -= dent(p) * smoothstep(0.0, 0.35, h / uTop);
  return max(h, 0.0);
}
${
  blanket
    ? /* glsl */ `
float hem(vec2 p) {
  float lift = textureLod(uDrape, (vec2(p.x, uEdge) - uRect.xy) / uRect.zw, 0.0).r;
  return uEdge + (noise(vec2(p.x, uEdge * 0.3 + 40.0), 1900.0 * BIG).r - 0.5) * 34.0 * BIG - lift * 0.16;
}

float blanket(vec2 p, out float d) {
  d = p.y - hem(p);
  if (d < -4.0) return 0.0;
  float thick = uCuff * 0.18;
  float body = smoothTex(uDrape, (p - uRect.xy) / uRect.zw).r * (1.0 + breath(p) * 0.1);
  float roll = clamp(d / (thick * 1.5), 0.0, 1.0);
  float h = body * 0.93 + thick * sqrt(1.0 - (1.0 - roll) * (1.0 - roll));
  // The turned-down part lies on top and ends in a soft edge of its own.
  float over = clamp((uCuff + uUnroll - d) / (thick * 0.9), 0.0, 1.0);
  h += thick * 0.75 * sqrt(1.0 - (1.0 - over) * (1.0 - over)) * roll;
  // Creases: long lazy ones, and tight ones across it where it has bunched up.
  vec4 n = noiseSoft(p + vec2(0.0, -uEdge * 0.55), 1150.0 * BIG);
  vec4 m = noiseSoft(vec2(p.x * 0.32, (p.y - uEdge) * 1.0) + 130.0, 520.0 * BIG);
  h += (n.r - 0.5) * thick * 2.6 + folds(p * vec2(1.0, 0.6) + vec2(60.0, -uEdge * 0.4), 1700.0 * BIG) * thick * 1.15;
  h += (m.r - 0.5) * thick * (0.5 + 2.4 * uBunch) * smoothstep(uCuff * 0.8, uCuff * 1.6, d);
  h += (noiseSoft(p, 260.0 * BIG).r - 0.5) * thick * 0.2;
  h -= dent(p) * 0.8;
  // It comes to rest on the sheet softly; cut off flat, that would show.
  float soft = thick * 0.9 * roll;
  return 0.5 * (h + sqrt(h * h + soft * soft));
}
`
    : ""
}
void main() {
  vec2 p = here();
  float sd, d = -99.0;
  float h = dough(p, sd);
  float b = ${blanket ? "blanket(p, d)" : "0.0"};
  outRelief = vec4(h, clamp(sd, -99.0, 99.0), b, clamp(d, -99.0, 999.0));
}
`;

export const light = (blanket: boolean, toppings: boolean) => /* glsl */ `${HEAD.replace(
  "\n",
  `\n${blanket ? "#define BLANKET\n" : ""}${toppings ? "#define TOPPINGS\n" : ""}`,
)}
uniform float uBake;      // 0 raw, 1 golden
uniform float uDark;      // how far the baker takes it: 0 pale, 0.5 golden, 1 dark
uniform float uTopping;   // 0 none, 1 sesame, 2 poppy, 3 sugar
uniform float uFlour;
uniform float uStripe;    // width of one stripe
uniform vec3 uGround;     // linear, like every colour here
uniform vec3 uPillowColor;
uniform vec3 uStripeA;
uniform vec3 uStripeB;
uniform vec3 uCuffColor;
uniform sampler2D uBed;
uniform sampler2D uRelief;
uniform vec3 uLight;      // towards the light
uniform vec3 uKey;        // its colour
uniform vec3 uAir;        // what is left where it does not reach
uniform vec4 uBeam;       // the window it comes through: centre, how much it shows, size
uniform float uGlow;      // an oven underneath
uniform float uFrame;     // 1: at the top and bottom of the picture it is always day
uniform vec4 uFlat;       // everything turns into this one colour

out vec4 outColor;

const vec3 DAYLIGHT = vec3(1.0, 0.965, 0.90);

// What the light is like at this very spot; main() sets them.
vec3 gKey, gAir;
float gGlow, gBeam, gSun = 1.0;

// The maps have one texel for every pixel, and their first row is the bottom one.
vec4 at(sampler2D map, vec2 p) {
  vec2 s = (p - uCam.xy) * uCam.z / uRes + 0.5;
  return textureLod(map, vec2(s.x, 1.0 - s.y), 0.0);
}
// A distance in the bed, rounded to whole texels.
float steps(float css) { float k = uDpr * uCam.z; return max(1.0, floor(css * k + 0.5)) / k; }

// Sun or moon through a window. It lies on the bed and climbs over what is in it.
float pane(vec2 p, float h) {
  vec2 q = (p - uLight.xy / uLight.z * h - uBeam.xy * uRes) / ((uRes.x + uRes.y) * 0.5 * uBeam.w);
  q = vec2(q.x + q.y * 0.42, q.y - q.x * 0.16);
  vec2 a = abs(q);
  const float S = 0.03;
  float f = (1.0 - smoothstep(0.42 - S, 0.42 + S, a.x)) * (1.0 - smoothstep(0.38 - S, 0.38 + S, a.y));
  return f * smoothstep(0.0, S, a.x - 0.012) * smoothstep(0.0, S, abs(a.y - 0.13) - 0.008);
}
float sunAt(vec2 p, float h) { return mix(1.0, gBeam > 0.0 ? pane(p, h) : 1.0, gBeam); }

// Slope of the soft lumps at one scale.
vec2 lumps(vec2 p, float size) {
  float e = size / 200.0;
  return vec2(noiseSoft(p + vec2(e, 0.0), size).r - noiseSoft(p - vec2(e, 0.0), size).r,
              noiseSoft(p + vec2(0.0, e), size).r - noiseSoft(p - vec2(0.0, e), size).r) / (2.0 * e);
}

float scene(vec2 p) {
  vec4 s = at(uRelief, p);
  return s.a > 0.0 ? s.b : s.g > 0.0 ? s.r : 0.0;
}

float shadow(vec2 p, float h) {
  float far = max(uTop * 1.15, 24.0);
  float grain = noise(seen() * uDpr, 256.0).a;
  float lit = 1.0;
  const int STEPS = 14;
  for (int i = 0; i < STEPS; i++) {
    float t = (float(i) + 0.35 + grain * 0.8) / float(STEPS);
    t *= t;
    float run = t * far;
    float ray = h + 0.8 + uLight.z * run;
    lit = min(lit, 1.0 + (ray - scene(p + uLight.xy * run)) / (run * 0.42 + 2.5));
  }
  return smoothstep(0.0, 1.0, lit);
}

// A tall window with a cross in it, seen in anything shiny.
float window(vec3 n) {
  vec3 r = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
  vec2 q = r.xy / max(r.z + 0.55, 0.05) - vec2(-0.5, -0.58);
  q = mat2(0.94, -0.34, 0.34, 0.94) * q;
  vec2 e = smoothstep(vec2(0.24, 0.30), vec2(0.10, 0.14), abs(q));
  vec2 bar = smoothstep(vec2(0.0), vec2(0.05), abs(q));
  return e.x * e.y * mix(0.45, 1.0, bar.x * bar.y);
}

vec3 lightOn(vec3 n, float lit, float open, vec3 bounce) {
  float key = max(dot(n, uLight), 0.0) * lit * gSun;
  vec3 sky = mix(vec3(0.50, 0.58, 0.78), vec3(0.90, 0.95, 1.06), n.z * 0.5 + 0.5);
  vec3 e = gKey * key * 0.92 + (sky * 0.42 + bounce * (1.0 - n.z) * 0.30) * open * gAir;
  e += vec3(1.0, 0.33, 0.07) * gGlow * max(dot(n, vec3(0.10, 0.80, 0.59)), 0.0) * 1.5;
  // By day a flat, open, lit surface comes out at exactly its own colour.
  return e / (DAYLIGHT * 0.632 * 0.92 + vec3(0.90, 0.95, 1.06) * 0.42);
}

vec3 crust(float t) {
  vec3 raw = vec3(0.905, 0.775, 0.56);
  vec3 c = mix(raw, vec3(0.93, 0.60, 0.20), smoothstep(0.02, 0.28, t));
  c = mix(c, vec3(0.74, 0.30, 0.040), smoothstep(0.24, 0.55, t));
  c = mix(c, vec3(0.42, 0.112, 0.016), smoothstep(0.5, 0.82, t));
  return mix(c, vec3(0.135, 0.036, 0.012), smoothstep(0.8, 1.15, t));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Scattered seeds: x is the height of the nearest one, yz its slope, w its shade.
vec4 seeds(vec2 p, float cell, float amount, float longness) {
  vec2 id = floor(p / cell);
  vec4 best = vec4(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(i, j);
    float r = hash(c + 3.7);
    if (r > amount) continue;
    vec2 at = (c + 0.5 + 0.95 * (vec2(hash(c), hash(c + 19.1)) - 0.5)) * cell;
    float turn = hash(c + 7.3) * 6.2832;
    vec2 q = p - at;
    q = vec2(cos(turn) * q.x + sin(turn) * q.y, -sin(turn) * q.x + cos(turn) * q.y);
    float narrow = 1.0 + (longness - 1.0) * (0.5 + 0.7 * q.x / cell);
    vec2 s = vec2(q.x, q.y * max(narrow, 0.8)) / (cell * 0.36);
    float h = 1.0 - dot(s, s);
    if (h > best.x) {
      vec2 g = -2.0 * vec2(s.x, s.y * longness) / 1.0;
      g = vec2(cos(turn) * g.x - sin(turn) * g.y, sin(turn) * g.x + cos(turn) * g.y);
      best = vec4(h, g, hash(c + 11.0));
    }
  }
  return best;
}

void main() {
  vec2 s = seen(), p = here();
  float px = 1.0 / (uDpr * uCam.z);
  // Where this picture meets the page above and below it, the two have to match.
  float rim = min(s.y, uRes.y - s.y);
  float room = mix(1.0, smoothstep(0.0, uRes.y * 0.3, rim), uFrame);
  gKey = mix(DAYLIGHT * 0.632 / max(uLight.z, 0.2), uKey, room);
  gAir = mix(vec3(1.0), uAir, room);
  gGlow = uGlow * room * (0.14 + 1.05 * smoothstep(0.05, 0.85, s.y / uRes.y));
  gBeam = uBeam.z * room;

  vec4 relief = at(uRelief, p);
  float h = relief.r, sd = relief.g;
  float onDough = smoothstep(-0.6 * px, 0.6 * px, sd);
#ifdef BLANKET
  float bh = relief.b, d = relief.a;
  float onBlanket = smoothstep(-0.6 * px, 0.6 * px, d);
#else
  const float onBlanket = 0.0;
#endif

  vec4 grain = noise(p, 256.0);
  vec4 broad = noiseSoft(p + 77.0, 640.0);

  float near = clamp(smoothTex(uDrape, (p - uRect.xy) / uRect.zw).r / (uTop * 0.55), 0.0, 1.0);
  float open = 1.0 - 0.5 * near * (1.0 - onDough);
  float lit = onBlanket > 0.99 ? 1.0 : shadow(p, onDough > 0.5 ? h : 0.0);
  // Right at the outline the ray belongs to the dough; the cloth is in its shade.
  float below = onDough > 0.5 ? min(lit, 0.2) : lit;

  vec3 under = uGround;
  vec3 un = vec3(0.0, 0.0, 1.0);
  float shade = 1.0;
#ifdef BLANKET
  // Sheet and pillow, from the map that was drawn once.
  vec2 e = vec2(steps(2.0), 0.0);
  gSun = sunAt(p, (relief.r + at(uBed, p).g) * 0.5);
  vec4 bed = at(uBed, p);
  vec4 bx = at(uBed, p + e.xy) - at(uBed, p - e.xy);
  vec4 by = at(uBed, p + e.yx) - at(uBed, p - e.yx);
  float inside = bed.b;
  float on = smoothstep(-0.6 * px, 0.6 * px, inside);
  vec2 g = vec2(bx.g, by.g) / (2.0 * e.x);
  g *= min(1.0, 1.9 / max(length(g), 0.001));
  un = normalize(mix(normalize(vec3(-vec2(bx.r, by.r) / (2.0 * e.x), 1.0)), normalize(vec3(-g, 1.0)), on));
  under = mix(uGround, mix(vec3(0.86, 0.91, 1.0), uPillowColor, smoothstep(9.5 - px, 9.5 + px, inside)), on);
  // The pillow's shadow falls away from the light, onto the sheet.
  shade = mix(1.0 - 0.42 * smoothstep(-26.0, 20.0, at(uBed, p + uLight.xy * 26.0).b), 1.0, on);
#else
  gSun = sunAt(p, 0.0);
#endif
  vec3 color = under * lightOn(un, mix(0.12, 1.0, below) * shade, open, under);
  // Some flour, spilled round the letters.
  float speck = noise(p * 1.7, 256.0).b * 0.55 + noise(p * uDpr + 9.0, 256.0).a * 0.45;
  float thrown = (near * 0.34 + 0.05) * smoothstep(0.30, 0.75, broad.g) + near * 0.10;
  float spill = smoothstep(-0.10, 0.16, speck - 1.0 + thrown * 1.35 + 0.12) * step(0.01, uFlour) * uFlour;
#ifndef BLANKET
  spill *= smoothstep(0.0, 70.0, rim);
#endif
  color = mix(color, vec3(0.93) * lightOn(un, mix(0.2, 1.0, below) * shade, open, under), spill * 0.8);

  // Dough.
  if (onDough > 0.0 && onBlanket < 1.0) {
    gSun = sunAt(p, h);
    vec2 e2 = vec2(steps(max(uTexel, uTop * 0.05)), 0.0);
    vec2 slope = vec2(at(uRelief, p + e2.xy).r - at(uRelief, p - e2.xy).r,
                      at(uRelief, p + e2.yx).r - at(uRelief, p - e2.yx).r) / (2.0 * e2.x);
    // The outline is a cliff on the map; the side of a loaf only turns under.
    slope *= min(1.0, 2.5 / max(length(slope), 0.001));

    float bake = wave(uBake, p);
    float rise = wave(uRise, p);
    float up = clamp(h / uTop, 0.0, 1.0);
    // How much of the light there is to be mirrored.
    vec3 shine = gKey * mix(0.25, 1.0, gSun);

    // Raw skin is almost smooth, with a few gas bubbles under it. Crust blisters.
    slope += lumps(p, uTop * 12.0) * uTop * mix(0.50, 0.42, bake) + lumps(p + 50.0, uTop * 4.0) * uTop * mix(0.022, 0.03, bake);
    // Gas under the skin: domes that come up as it rises, and blister in the oven.
    vec4 gas = seeds(p, uTop * 0.62, 0.62 * rise * smoothstep(0.35, 0.6, up), 1.0);
    vec4 fizz = seeds(p + 400.0, uTop * 0.27, 0.45 * rise * smoothstep(0.25, 0.5, up), 1.0);
    float dome = smoothstep(0.0, 0.5, gas.x) * mix(0.5, 1.0, gas.w);
    float dot2 = smoothstep(0.0, 0.5, fizz.x);
    slope += (gas.yz * dome * 0.15 + fizz.yz * dot2 * 0.08) * mix(1.0, 0.45, bake);
    vec3 n = normalize(vec3(-slope, 1.0));

    float dark = mix(0.52, 1.18, uDark);
    // The top catches the heat; the sides, low and close together, stay blond.
    float hot = pow(up, 1.1) * smoothstep(0.0, uTop * 0.7, sd);
    float t = bake * (dark * (0.36 + 0.92 * hot) + (broad.r - 0.5) * 0.34 * (0.25 + hot) + (grain.g - 0.5) * 0.03);
    t = max(t, bake * 0.12);
    vec3 albedo = crust(t);
    albedo *= 1.0 + (broad.g - 0.5) * 0.10 * (1.0 - bake);
    albedo = mix(albedo, vec3(0.97, 0.88, 0.70), max(dome, dot2) * 0.45 * (1.0 - bake));

    float open2 = mix(0.42, 1.0, smoothstep(0.0, 0.5, up));
    // Light gets a little way into dough, so its shadows stay warm.
    float wrap = clamp((dot(n, uLight) + 0.45) / 1.45, 0.0, 1.0);
    vec3 glow = vec3(1.0, 0.56, 0.26) * wrap * mix(0.20, 0.07, bake) * shine;
    glow += vec3(1.0, 0.30, 0.05) * gGlow * 0.30;
    vec3 c = albedo * (lightOn(n, mix(0.16, 1.0, lit), open2, uGround * 1.5) * mix(0.90, 0.96, bake) + glow);

    // Flour: caught on top, dusty, gone patchy after the oven.
    float dust = smoothstep(0.40, 0.95, broad.b * 0.7 + grain.b * 0.5 + up * 0.25 - 0.10) * uFlour;
    dust *= smoothstep(0.15, 0.6, up) * mix(0.5, 0.0, bake);
    c = mix(c, vec3(0.93, 0.91, 0.87) * lightOn(n, mix(0.3, 1.0, lit), open2, uGround), dust);

    // Egg wash: a broad sheen, a window in it, and sky at the edges.
    float gloss = bake * (1.0 - clamp(dust * 3.0, 0.0, 1.0));
    vec3 half1 = normalize(uLight + vec3(0.0, 0.0, 1.0));
    vec3 mirror = vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0);
    float sheen = pow(max(dot(mirror, uLight), 0.0), 7.0);
    c += vec3(1.0, 0.86, 0.62) * shine * mix(0.3, 1.0, lit) * sheen * mix(0.04, 0.15, gloss);
    c += vec3(1.0, 0.95, 0.86) * shine * mix(0.2, 1.0, lit) * window(n) * 0.6 * gloss;
    c += vec3(0.50, 0.66, 1.0) * gAir * pow(1.0 - n.z, 3.0) * 0.09 * gloss;

#ifdef TOPPINGS
    if (uTopping > 0.5) {
      float cell = max(uTop * 0.13, 4.2);
      float land = smoothstep(0.42, 0.62, up + (broad.b - 0.5) * 0.35);
      // How big, how many, how long.
      vec3 kind = uTopping < 1.5 ? vec3(1.25, 0.62, 1.75) : uTopping < 2.5 ? vec3(0.62, 0.72, 1.1) : vec3(0.95, 0.66, 1.35);
      vec4 seed = seeds(p, cell * kind.x, kind.y * land, kind.z);
      float onSeed = smoothstep(0.0, 0.18, seed.x);
      vec3 sn2 = normalize(vec3(-slope - seed.yz * 0.55, 1.0));
      vec3 base = uTopping < 1.5 ? mix(vec3(0.90, 0.70, 0.40), vec3(0.72, 0.42, 0.14), seed.w * (0.3 + 0.7 * bake))
                : uTopping < 2.5 ? mix(vec3(0.030, 0.034, 0.055), vec3(0.09, 0.09, 0.13), seed.w)
                : vec3(0.96, 0.95, 0.93);
      vec3 sc = base * lightOn(sn2, mix(0.3, 1.0, lit), 1.0, uGround);
      sc += shine * pow(max(dot(sn2, half1), 0.0), 30.0) * (uTopping > 2.5 ? 0.7 : 0.18) * lit;
      float dip = smoothstep(-0.9, 0.0, seed.x) * (1.0 - onSeed);
      c *= 1.0 - dip * 0.28 * step(0.01, land);
      c = mix(c, sc, onSeed);
    }
#endif
    color = mix(color, c, onDough);
  }

#ifdef BLANKET
  if (onBlanket > 0.0) {
    gSun = sunAt(p, bh);
    float turned = uCuff + uUnroll;
    vec2 e3 = vec2(steps(1.75), 0.0);
    vec2 slope = vec2(at(uRelief, p + e3.xy).b - at(uRelief, p - e3.xy).b,
                      at(uRelief, p + e3.yx).b - at(uRelief, p - e3.yx).b) / (2.0 * e3.x);
    slope *= min(1.0, 2.4 / max(length(slope), 0.001));
    // Woven cotton.
    float weave = (sin(p.x * 3.1) * sin(p.y * 3.1)) * 0.02 * smoothstep(1.2, 2.0, uDpr);
    vec3 n = normalize(vec3(-slope + weave, 1.0));
    // The pattern is printed on cloth, so it bends over what lies underneath.
    float x = p.x + slope.x * 9.0 - uRes.x * 0.5;
    float wide = uStripe;
    float w = abs(fract(x / (2.0 * wide)) * 2.0 - 1.0) * wide;
    float stripe = smoothstep(-px, px, w - wide * 0.5);
    vec3 cloth = mix(uStripeA, uStripeB, stripe);
    float cuff = 1.0 - smoothstep(turned - px, turned + px, d);
    cloth = mix(cloth, uCuffColor, cuff);
    // One line of stitching along the turned-down edge.
    float seam = abs(d - turned + 11.0);
    float stitch = smoothstep(1.3, 0.5, seam) * smoothstep(0.30, 0.36, abs(fract(p.x / 11.0) - 0.5)) * cuff;
    cloth *= 1.0 - stitch * 0.22;
    float tucked = smoothstep(turned + uCuff * 0.42, turned, d) * (1.0 - cuff);
    // A window's edge is softer on cloth.
    gSun = mix(gSun, 1.0, 0.18);
    float litB = shadow(p, bh);
    vec3 c = cloth * lightOn(n, mix(0.35, 1.0, litB), 1.0 - tucked * 0.45, cloth);
    color = mix(color, c, onBlanket);
  }
#endif

  color = mix(color, uFlat.rgb, uFlat.a);
  // Too bright goes a little paler, not another colour.
  float most = max(max(color.r, color.g), color.b);
  if (most > 1.0) color = mix(color / most, vec3(1.0), 0.4 * (1.0 - 1.0 / most));
  color = max(color, 0.0);
  color = mix(color * 12.92, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, color));
  outColor = vec4(color + (noise(s * uDpr, 256.0).a - 0.5) / 255.0, 1.0);
}
`;
