// GLSL for The Room. The room was path-traced in Blender one light layer at a
// time (see tools/room), so nothing here computes lighting for the model: each
// fragment adds the finished layers back together and applies the film curve.

/** AgX with the "medium high contrast" look, to match the Blender renders. */
const film = /* glsl */ `
uniform vec2 uRes;
uniform vec2 uMid;
uniform float uExposure;
uniform float uTime;

const mat3 TO_2020 = mat3(0.6274, 0.0691, 0.0164, 0.3293, 0.9195, 0.0880, 0.0433, 0.0113, 0.8956);
const mat3 FROM_2020 = mat3(1.6605, -0.1246, -0.0182, -0.5876, 1.1329, -0.1006, -0.0728, -0.0083, 1.1187);
const mat3 INSET = mat3(0.856627153315983, 0.137318972929847, 0.11189821299995, 0.0951212405381588, 0.761241990602591, 0.0767994186031903, 0.0482516061458583, 0.101439036467562, 0.811302368396859);
const mat3 OUTSET = mat3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826, -0.11060664309660323, 1.157823702216272, -0.11060664309660294, -0.016493938717834573, -0.016493938717834257, 1.2519364065950405);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 develop(vec3 c) {
  vec2 v = (gl_FragCoord.xy - uMid) / uRes.y;
  c *= uExposure * mix(1.0, 0.42, smoothstep(0.35, 1.15, length(v * vec2(0.86, 1.0))));
  c = INSET * (TO_2020 * c);
  c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0);
  c = clamp((c - 0.435) * 1.2 + 0.435, 0.0, 1.0);
  vec3 x2 = c * c, x4 = x2 * x2;
  c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232;
  c = FROM_2020 * pow(max(OUTSET * c, 0.0), vec3(2.2));
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  float g = hash(gl_FragCoord.xy + fract(uTime) * 517.0) - 0.5;
  return c + g * (0.012 + 0.022 * (1.0 - c));
}
`;

/** The hearth breathes: strongest at the coals, gone by the far tables. */
const fire = /* glsl */ `
uniform float uFlick;
float hearth(vec3 p) {
  vec2 d = p.xz - vec2(0.0, -6.0);
  return 1.0 + uFlick * exp(-dot(d, d) * 0.10);
}
`;

export const floorVert = /* glsl */ `
varying vec3 vP;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const floorFrag = /* glsl */ `
${film}${fire}
uniform sampler2D tBase, tSpots, tWindow, tFan;
uniform vec3 uTables[8];
uniform float uLight[8];
uniform float uBase, uWindow, uFan, uFocus, uSoft;
varying vec3 vP;
void main() {
  vec2 uv = vec2((vP.x + 7.6) / 15.2, (vP.z + 5.6) / 10.4);
  // out of focus away from the table in view: read a softer mip
  float soft = uSoft * clamp(abs(distance(cameraPosition, vP) - uFocus) * 0.75, 0.0, 2.6);
  float sum = 1e-5, light = 0.0;
  for (int i = 0; i < 8; i++) {
    vec2 d = vP.xz - uTables[i].xz;
    float w = exp(-dot(d, d) * 0.62);
    sum += w;
    light += w * uLight[i];
  }
  vec2 f = vP.xz / 4.4;
  float cs = cos(uFan), sn = sin(uFan);
  float shade = texture2D(tFan, mat2(cs, -sn, sn, cs) * f + 0.5, 3.5).a * step(max(abs(f.x), abs(f.y)), 0.7);
  vec3 c = texture2D(tBase, uv, soft).rgb * uBase * hearth(vP)
         + texture2D(tSpots, uv, soft).rgb * 0.5 * (light / sum)
         + texture2D(tWindow, uv, soft).rgb * 0.8 * uWindow;
  gl_FragColor = vec4(develop(c * (1.0 - 0.42 * shade)), 1.0);
}`;

export const roomVert = /* glsl */ `
varying vec2 vUv;
varying vec3 vP;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const roomFrag = /* glsl */ `
${film}${fire}
uniform sampler2D tBase, tWindow;
uniform float uBase, uWindow, uBaseRange, uWindowRange, uFocus, uSoft;
varying vec2 vUv;
varying vec3 vP;
void main() {
  float soft = uSoft * clamp(abs(distance(cameraPosition, vP) - uFocus) * 0.7, 0.0, 2.0);
  vec3 c = texture2D(tBase, vUv, soft).rgb * uBaseRange * uBase;
  float coals = step(vP.z, -5.75) * step(abs(vP.x), 1.4) * step(vP.y, 1.0);
  c *= hearth(vP) + coals * uFlick * 1.5 * (hash(floor(vP.xz * 9.0)) - 0.2);
  float heat = max(c.r, max(c.g, c.b));      // embers run red to orange, never to white
  c = mix(c, 0.62 * heat * mix(vec3(0.85, 0.13, 0.012), vec3(0.95, 0.40, 0.07), smoothstep(0.5, 2.1, heat)), coals * smoothstep(0.12, 0.6, heat));
  c += texture2D(tWindow, vUv, soft).rgb * uWindowRange * uWindow;
  gl_FragColor = vec4(develop(c), 1.0);
}`;

/** Table settings and chairs: one baked model each, drawn once per table. */
export const setVert = /* glsl */ `
attribute float aTable;
attribute float aSeat;
uniform float uSeats;
varying vec2 vUv;
varying vec3 vP;
flat varying int vT;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vP = w.xyz;
  vT = int(aTable + 0.5);
  vUv = uv;
  if (uSeats > 1.5) vUv = vec2((uv.x + mod(aSeat, 2.0)) * 0.5, (1.0 + uv.y - floor(aSeat * 0.5 + 0.01)) * 0.5);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const setFrag = /* glsl */ `
${film}${fire}
uniform sampler2D tBase, tSpots;
uniform float uLight[8];
uniform vec3 uTint[8];
uniform vec3 uDusk[8];
uniform float uBase, uWindow, uBaseRange, uSpotsRange, uFlame[8];
varying vec2 vUv;
varying vec3 vP;
flat varying int vT;
void main() {
  vec3 base = texture2D(tBase, vUv).rgb * uBaseRange * uBase;
  vec3 spots = texture2D(tSpots, vUv).rgb * uSpotsRange;
  vec3 c = base * uTint[vT] * uFlame[vT] * hearth(vP) + spots * (uLight[vT] + uDusk[vT] * uWindow);
  gl_FragColor = vec4(develop(c), 1.0);
}`;

export const glassVert = /* glsl */ `
attribute float aTable;
varying vec3 vN, vV;
flat varying int vT;
void main() {
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vV = cameraPosition - w.xyz;
  vT = int(aTable + 0.5);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** Thin glass only adds light: a bright rim and two glints. */
export const glassFrag = /* glsl */ `
uniform float uLight[8];
varying vec3 vN, vV;
flat varying int vT;
void main() {
  vec3 n = normalize(vN), v = normalize(vV);
  float f = pow(1.0 - abs(dot(n, v)), 3.0);
  vec3 r = reflect(-v, n);
  float key = pow(max(dot(r, normalize(vec3(-0.12, 0.97, -0.17))), 0.0), 260.0);
  float side = pow(max(dot(r, normalize(vec3(0.1, 0.35, -0.9))), 0.0), 30.0);
  float l = uLight[vT];
  vec3 c = vec3(1.0, 0.80, 0.58) * (f * (0.05 + 0.13 * l) + key * 0.9 * l) + vec3(1.0, 0.5, 0.2) * side * 0.05;
  gl_FragColor = vec4(c, 1.0);
}`;

/**
 * The leather runner that marks a taken table. uRoll goes 0 to 1: the roll is
 * set down at the left edge, then unrolls across the table.
 */
export const runnerVert = /* glsl */ `
uniform float uRoll, uWide;
varying vec2 vUv;
varying vec3 vP, vN;
varying float vFade;
const float LEN = 1.40, R0 = 0.034, EDGE = 0.612;
void main() {
  float s = (position.x + 0.5) * LEN;
  float drop = 1.0 - smoothstep(0.0, 0.16, uRoll);
  float t = clamp((uRoll - 0.14) / 0.86, 0.0, 1.0);
  float front = t * LEN;
  float x = s, y = 0.0;
  vec3 n = vec3(0.0, 1.0, 0.0);
  if (s > front) {
    float r = R0 * sqrt(max(0.06, 1.0 - t));
    float a = (s - front) / r;
    float q = r * (1.0 - 0.018 * a / 6.2832);
    x = front + q * sin(a);
    y = r - q * cos(a);
    n = vec3(-sin(a), cos(a), 0.0);
  }
  x -= LEN * 0.5;
  float over = abs(x) - EDGE;
  if (over > 0.0) {                       // it hangs over the table edge
    float k = min(over / 0.03, 1.0);
    y -= max(over - 0.015, 0.0) * k;
    x = sign(x) * (EDGE + min(over, 0.018));
    n = normalize(mix(n, vec3(sign(x), 0.25, 0.0), k));
  }
  vec3 p = vec3(x, 0.7535 + y + drop * drop * 0.35, position.y * uWide);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vUv = vec2(position.x + 0.5, 0.5 - position.y);   // the reader stands at +z
  vP = w.xyz;
  vN = normalize(mat3(modelMatrix) * n);
  vFade = 1.0 - drop;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const runnerFrag = /* glsl */ `
${film}
uniform sampler2D tInk;
uniform vec3 uCandle, uHide;
uniform float uGlow, uSpot, uWide;
varying vec2 vUv;
varying vec3 vP, vN;
varying float vFade;
void main() {
  if (vFade < 0.02) discard;
  vec3 v = normalize(cameraPosition - vP);
  bool top = dot(vN, v) > 0.0;            // the printed side
  vec3 n = normalize(top ? vN : -vN);
  vec3 toC = uCandle - vP;
  float d2 = dot(toC, toC);
  float candle = max(dot(n, toC) / sqrt(d2), 0.0) / (d2 + 0.02) * 0.055 * uGlow;
  vec3 light = vec3(1.0, 0.56, 0.24) * (candle + 0.10) + vec3(1.0, 0.80, 0.58) * uSpot * 0.85 * max(n.y, 0.0);
  // pebbled grain, a pressed border line, then the foil
  vec2 g = vUv * vec2(1.40, uWide) * 210.0;
  float grain = 0.86 + 0.28 * hash(floor(g)) * hash(floor(g * 0.5 + 7.0));
  float ink = top ? texture2D(tInk, vUv).r : 0.0;
  float glint = pow(max(dot(reflect(-v, n), normalize(vec3(sin(vP.x * 2.2) * 0.3, 1.0, -0.25))), 0.0), 9.0);
  // gold leaf is set in display colours: the film curve would bleach it to cream
  float shine = clamp(0.62 + 0.30 * glint + 0.42 * dot(light, vec3(0.33)), 0.0, 1.12);
  vec3 foil = mix(vec3(0.80, 0.50, 0.20), vec3(1.0, 0.83, 0.53), shine * shine) * shine;
  gl_FragColor = vec4(mix(develop(uHide * grain * light * 2.2), foil, ink), vFade);
}`;

/** Lens glow around flames. Soft light only; sizes are in metres. */
export const glowVert = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime, uPx, uStill;
varying vec3 vC;
void main() {
  vec4 m = modelViewMatrix * vec4(position, 1.0);
  float f = 1.0 + (1.0 - uStill) * (0.10 * sin(uTime * 7.3 + aPhase) + 0.08 * sin(uTime * 13.1 + aPhase * 2.7));
  vC = aColor * f;
  gl_PointSize = min(aSize * uPx / -m.z, 900.0);
  gl_Position = projectionMatrix * m;
}`;

export const glowFrag = /* glsl */ `
varying vec3 vC;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(1.0 - r, 0.0), 2.6);
  gl_FragColor = vec4(vC * a, 1.0);
}`;

/** The flame itself, upright and turned to the camera, so it vanishes from above. */
export const flameVert = /* glsl */ `
attribute float aPhase;
uniform float uTime, uStill;
varying vec2 vUv;
varying float vF;
void main() {
  vec3 o = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 toCam = normalize(vec3(cameraPosition.x - o.x, 0.0001, cameraPosition.z - o.z));
  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
  float t = position.y + 0.5;
  float sway = (1.0 - uStill) * (sin(uTime * 3.1 + aPhase) * 0.004 + sin(uTime * 8.3 + aPhase * 1.7) * 0.0022) * t * t;
  vF = 1.0 + (1.0 - uStill) * 0.12 * sin(uTime * 9.7 + aPhase);
  vec3 w = o + side * (position.x * 0.030 + sway) + vec3(0.0, t * 0.052 * vF, 0.0);
  vUv = vec2(position.x + 0.5, t);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

export const flameFrag = /* glsl */ `
varying vec2 vUv;
varying float vF;
void main() {
  float x = abs(vUv.x - 0.5) * 2.0, y = vUv.y;
  float w = 0.62 * pow(y + 0.02, 0.42) * pow(max(1.0 - y, 0.0), 0.72) * 1.55;
  float body = smoothstep(w, w * 0.45, x) * smoothstep(0.0, 0.10, y);
  vec3 c = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.90, 0.66), smoothstep(w, 0.0, x));
  gl_FragColor = vec4(c * body * (0.75 + 0.25 * vF), 1.0);
}`;

/** The fan, already blurred by the lens and by turning. Light stays put while it spins. */
export const fanVert = /* glsl */ `
varying vec2 vUv;
varying vec2 vD;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec4 o = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vUv = uv;
  vD = w.xz - o.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const fanFrag = /* glsl */ `
${film}
uniform sampler2D tFan;
uniform float uOpacity, uWindow;
varying vec2 vUv;
varying vec2 vD;
void main() {
  vec4 t = texture2D(tFan, vUv);
  vec2 d = vD / max(length(vD), 1e-3);
  vec3 light = vec3(1.0, 0.58, 0.30) * (0.40 + 0.36 * -d.y) + vec3(0.35, 0.50, 0.95) * uWindow * (0.4 + 0.6 * -d.x);
  gl_FragColor = vec4(develop(t.rgb * light), t.a * uOpacity);
}`;

export const skyFrag = /* glsl */ `
${film}
uniform float uWindow;
varying vec3 vP;
void main() {
  vec3 c = mix(vec3(0.11, 0.15, 0.27), vec3(0.20, 0.30, 0.56), clamp(vP.y / 4.0, 0.0, 1.0)) * (0.05 + uWindow * 1.3);
  // evening is only there through the windows, not over the top of the wall
  float t = (-8.0 - cameraPosition.x) / (vP.x - cameraPosition.x);
  c *= step(mix(cameraPosition.y, vP.y, t), 4.0);
  gl_FragColor = vec4(develop(c), 1.0);
}`;
