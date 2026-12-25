// Lights a photograph with a lamp that can be moved, in plain WebGL 2.
//
// Every pixel comes from the photograph. The map next to it (see
// tools/hands/relight_maps.py) says how near each point is and which way it
// faces, which is enough to work out how a lamp would fall on it, what it would
// throw into shadow, and how near things shift against far ones.

export type Frame = { x: number; y: number; w: number; h: number };

export type Shot = {
  /** Where the photo sits on the canvas, in canvas pixels. */
  frame: Frame;
  /** The visible part of the photo: offset and size, in fractions of it. */
  crop: { x: number; y: number; w: number; h: number };
  /** How far the picture fades to black at left, top, right, bottom (fractions of the frame). */
  fade: [number, number, number, number];
  /** Lamp position in the frame. Both axes are measured in frame heights. */
  lamp: [number, number];
  radius: number;
  color: [number, number, number];
  gain: number;
  relief: number;
  flame: [number, number, number, number];
  /** 0 = dark, 1 = lamp fully lit. */
  level: number;
  /** 0 = lamp only, 1 = the photograph as it was taken. */
  full: number;
  /** Shift of near against far, in fractions of the photo. */
  tilt: [number, number];
  push: number;
  time: number;
};

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uPhoto, uMap;
uniform vec2 uCanvas, uMapSize, uLamp, uTilt;
uniform vec4 uFrame, uCrop, uFade, uFlame;
uniform vec3 uColor;
uniform float uRadius, uGain, uRelief, uLevel, uFull, uPush, uTime;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// The map is three tiles in one strip. Keep half a pixel clear of the seams.
float tile(vec2 uv, float n) {
  float pad = 0.75 / uMapSize.y;
  return texture(uMap, vec2(clamp(uv.x, 0.0, 1.0), (clamp(uv.y, pad, 1.0 - pad) + n) / 3.0)).r;
}

vec3 linear(vec3 c) { return c * c * (c * 0.305306 + 0.682171) + c * 0.012523; }
vec3 display(vec3 c) { return max(1.055 * pow(max(c, 0.0), vec3(0.416667)) - 0.055, 0.0); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y);
  vec2 f = (px - uFrame.xy) / uFrame.zw;
  if (uLevel < 0.002 || f.x < 0.0 || f.y < 0.0 || f.x > 1.0 || f.y > 1.0) {
    outColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  float edge = smoothstep(0.0, max(uFade.x, 1e-4), f.x) * smoothstep(0.0, max(uFade.y, 1e-4), f.y)
             * smoothstep(0.0, max(uFade.z, 1e-4), 1.0 - f.x) * smoothstep(0.0, max(uFade.w, 1e-4), 1.0 - f.y);
  edge *= edge;

  float aspect = uFrame.z / uFrame.w;

  // Near things move more than far ones, as they do when you lean in. What ends
  // up under this pixel depends on its own depth, so close in on it.
  vec2 rest = uCrop.xy + f * uCrop.zw;
  vec2 lean = (uCrop.xy + 0.5 * uCrop.zw - rest) * uPush;
  vec2 uv = rest;
  for (int i = 0; i < 3; i++) {
    float near = tile(uv, 0.0) - 0.4;
    uv = rest + uTilt * near + lean * (1.0 + near);
  }

  // A flame already in the photo wavers. Only its own bright pixels travel.
  vec3 photo = texture(uPhoto, uv).rgb;
  float heat = 0.0;
  if (uFlame.w > 0.0) {
    vec2 q = (uv - uFlame.xy) * vec2(uCrop.w > 0.0 ? aspect * uCrop.w / uCrop.z : 1.0, 1.0);
    float around = 1.0 - smoothstep(0.0, uFlame.z, length(q));
    float bright = smoothstep(0.45, 0.85, max(photo.r, photo.g));
    vec2 rise = vec2(noise(uv * vec2(34.0, 16.0) + vec2(0.0, uTime * 2.6)),
                     noise(uv * vec2(20.0, 22.0) + vec2(7.0, uTime * 3.1))) - 0.5;
    photo = mix(photo, texture(uPhoto, uv + rise * vec2(0.011, 0.016) * around).rgb, bright * around);
    heat = around * around * uFlame.w * (0.9 + 0.2 * noise(vec2(uTime * 3.3, 4.0)));
  }
  vec3 albedo = linear(photo);

  float depth = tile(uv, 0.0);
  vec3 n = vec3(tile(uv, 1.0) * 2.0 - 1.0, tile(uv, 2.0) * 2.0 - 1.0, 0.0);
  n.z = sqrt(max(1.0 - dot(n.xy, n.xy), 0.04));

  vec3 p = vec3((uv - uCrop.xy) / uCrop.zw * vec2(aspect, 1.0), depth * uRelief);
  vec3 lamp = vec3(uLamp, uRelief + 0.13);
  vec3 to = lamp - p;
  float d2 = dot(to, to);
  float reach = uRadius * (1.0 + 3.0 * uFull);
  float fall = max(1.0 - d2 / (reach * reach), 0.0);
  fall = fall * fall / (0.35 + d2 * 5.0);

  vec3 lit = vec3(0.0);
  if (fall > 0.002) {
    vec3 l = to / sqrt(d2);
    float facing = clamp((dot(n, l) + 0.18) / 1.18, 0.0, 1.0);

    // Walk towards the lamp through the depth map; anything taller blocks it.
    float shade = 0.0;
    // An even dither that shifts every frame, so it blurs instead of speckling.
    float jitter = fract(52.9829189 * fract(dot(px + 5.588238 * floor(fract(uTime * 7.0) * 64.0), vec2(0.06711056, 0.00583715))));
    for (int i = 0; i < 20; i++) {
      float t = (float(i) + jitter) / 20.0;
      t = t * t * 0.92 + 0.012;
      vec3 s = p + to * t;
      vec2 su = uCrop.xy + s.xy / vec2(aspect, 1.0) * uCrop.zw;
      float over = tile(su, 0.0) * uRelief - s.z - 0.018;
      shade = max(shade, over / (0.07 + 0.22 * t));
    }
    float open = 1.0 - 0.8 * smoothstep(0.0, 1.0, shade);

    float lum = dot(albedo, vec3(0.3, 0.6, 0.1));
    vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
    float gloss = pow(max(dot(n, h), 0.0), 46.0) * smoothstep(0.01, 0.35, lum) * smoothstep(0.2, 0.5, depth) * 0.35;
    // Photographic black is a dark grey. Keep the lamp from turning it to fog.
    float toe = lum / (lum + 0.008);
    lit = uColor * fall * open * (albedo * toe * facing * uGain * 2.0 + gloss);
  }

  vec3 c = lit + albedo * (0.028 * uColor + heat);
  c = mix(c, albedo, smoothstep(0.0, 1.0, uFull) * 0.94);
  c *= uLevel * edge;

  // Round off the brightest parts without shifting their colour.
  float m = max(c.r, max(c.g, c.b));
  if (m > 0.7) c *= (0.7 + 0.3 * (1.0 - exp((0.7 - m) / 0.3))) / m;

  outColor = vec4(display(c) + (hash(px + fract(uTime) * 61.0) - 0.5) / 160.0, 1.0);
}`;

type Picture = { photo: WebGLTexture; map: WebGLTexture; mapHeight: number; mapWidth: number };

export class Lamp {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private at = new Map<string, WebGLUniformLocation | null>();
  private pictures = new Map<string, Picture | "loading">();
  private dead = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private onReady: () => void,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL 2 is not available");
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Link failed");
    gl.useProgram(program);
    this.program = program;
    gl.bindVertexArray(gl.createVertexArray());
    gl.uniform1i(this.u("uPhoto"), 0);
    gl.uniform1i(this.u("uMap"), 1);
  }

  private u(name: string) {
    if (!this.at.has(name)) this.at.set(name, this.gl.getUniformLocation(this.program, name));
    return this.at.get(name)!;
  }

  private async texture(url: string, mips: boolean) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    // Decoded off the main thread, so scrolling never waits for a photo.
    const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none" });
    if (this.dead) {
      bitmap.close();
      return null;
    }
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    const size = { tex, width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  }

  has(key: string) {
    const p = this.pictures.get(key);
    return p !== undefined && p !== "loading";
  }

  load(key: string, photoUrl: string, mapUrl: string) {
    if (this.pictures.has(key)) return;
    this.pictures.set(key, "loading");
    Promise.all([this.texture(photoUrl, true), this.texture(mapUrl, false)])
      .then(([photo, map]) => {
        if (!photo || !map) return;
        this.pictures.set(key, { photo: photo.tex, map: map.tex, mapWidth: map.width, mapHeight: map.height / 3 });
        this.onReady();
      })
      .catch(() => {
        // Ask again the next time this photo is needed.
        this.pictures.delete(key);
      });
  }

  resize(width: number, height: number) {
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
  }

  draw(key: string, shot: Shot) {
    const gl = this.gl;
    const picture = this.pictures.get(key);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (!picture || picture === "loading" || shot.level < 0.002) {
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.map);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture.photo);
    const { frame, crop } = shot;
    gl.uniform2f(this.u("uCanvas"), this.canvas.width, this.canvas.height);
    gl.uniform2f(this.u("uMapSize"), picture.mapWidth, picture.mapHeight);
    gl.uniform4f(this.u("uFrame"), frame.x, frame.y, frame.w, frame.h);
    gl.uniform4f(this.u("uCrop"), crop.x, crop.y, crop.w, crop.h);
    gl.uniform4f(this.u("uFade"), ...shot.fade);
    gl.uniform4f(this.u("uFlame"), ...shot.flame);
    gl.uniform2f(this.u("uLamp"), ...shot.lamp);
    gl.uniform2f(this.u("uTilt"), ...shot.tilt);
    gl.uniform3f(this.u("uColor"), ...shot.color);
    gl.uniform1f(this.u("uRadius"), shot.radius);
    gl.uniform1f(this.u("uGain"), shot.gain);
    gl.uniform1f(this.u("uRelief"), shot.relief);
    gl.uniform1f(this.u("uLevel"), shot.level);
    gl.uniform1f(this.u("uFull"), shot.full);
    gl.uniform1f(this.u("uPush"), shot.push);
    gl.uniform1f(this.u("uTime"), shot.time % 600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.dead = true;
    for (const p of this.pictures.values()) {
      if (p === "loading") continue;
      this.gl.deleteTexture(p.photo);
      this.gl.deleteTexture(p.map);
    }
    this.pictures.clear();
    this.gl.deleteProgram(this.program);
  }
}
