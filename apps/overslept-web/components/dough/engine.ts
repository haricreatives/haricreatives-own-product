import { buildField, detail, prepare, readGlyphs, type Field } from "./field";
import { blend, DAY, same, type Light } from "./light";
import { makeNoise, NOISE_SIZE } from "./noise";
import { BED, light, relief, VERTEX } from "./shaders";

export type Topping = "plain" | "sesame" | "poppy" | "sugar";

export interface DoughLook {
  /** 0 as cut, 1 fully risen. */
  rise: number;
  /** 0 raw, 1 baked. */
  bake: number;
  /** 0 pale, 0.5 golden, 1 dark. */
  dark: number;
  topping: Topping;
  flour: number;
  /** Colour of the surface under the dough. */
  ground: string;
  /** Top edge of the blanket in CSS pixels, or null for no blanket. */
  edge: number | null;
}

interface Options {
  /** Made by the caller and thrown away with the dough: a lost context cannot be reused. */
  canvas: HTMLCanvasElement;
  /** The real text on the page. Its letters are what gets kneaded. */
  text: HTMLElement;
  look: DoughLook;
  /** Whether seeds and sugar can be put on it. */
  toppings?: boolean;
  /** Keep the top and bottom of the picture in daylight, to match the page around it. */
  frame?: boolean;
  /** Letters that may be asked for later, inflated in quiet moments. */
  also?: string;
  /** Hold still: no breathing, and changes happen at once. */
  still: boolean;
  /** The letters were read (again): how big they are and where they stand. */
  onMeasure?: (size: number, baseline: number) => void;
  onReady?: () => void;
  onLost?: () => void;
}

const TOPPINGS: Record<Topping, number> = { plain: 0, sesame: 1, poppy: 2, sugar: 3 };
const DENT_CELL = 7;
/** Which texture unit each map lives on. */
const UNIT = { uShape: 0, uDrape: 1, uDent: 2, uNoise: 3, uBed: 4, uRelief: 5 } as const;

interface Pass {
  program: WebGLProgram;
  at: Map<string, WebGLUniformLocation>;
}
interface Target {
  tex: WebGLTexture;
  frame: WebGLFramebuffer;
}

export function linear(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)];
}

const COLORS = {
  uStripeA: linear("#f6f9ff"),
  uStripeB: linear("#bcd2ff"),
  uCuffColor: linear("#ffd95a"),
  uPillowColor: linear("#a9c6ff"),
};

/** Draws one piece of text as dough, keeps it breathing, and lets you poke it. */
export class Dough {
  private gl: WebGL2RenderingContext;
  private passes: Record<"bed" | "relief" | "light", Pass | null> = { bed: null, relief: null, light: null };
  private bed: Target | null = null;
  private relief!: Target;
  /** Sheet and pillow have to be drawn again. */
  private unmade = true;
  private shapeTex!: WebGLTexture;
  private drapeTex!: WebGLTexture;
  private dentTex!: WebGLTexture;
  private field: Field | null = null;
  private now: DoughLook;
  private goal: DoughLook;
  private ground: [number, number, number] = [0, 0, 0];
  private bunch = 0;
  private finger: { x: number; y: number; force: number } | null = null;
  private dents = new Float32Array(0);
  private settle = new Float32Array(0);
  private dentW = 0;
  private dentH = 0;
  private denting = false;
  private raf = 0;
  private last = 0;
  private drawn = 0;
  private clock = 0;
  private visible = false;
  private dirty = true;
  private quality = 1;
  private slow = 0;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private dead = false;
  private started = false;
  private light: Light = DAY;
  private dawn: Light = DAY;
  private lightRate = 2;
  /** Where the middle of the picture is, in the bed, and how near. Null: just over it. */
  private cam: [number, number, number] | null = null;
  /** The blanket pulled over everything: how far up, and how far turned down. */
  private over = 0;
  private unroll = 0;
  private flat: [number, number, number, number] = [0, 0, 0, 0];
  private kick = 0;
  private kickSpeed = 0;
  private look = [0, 0];
  private glanceTo = [0, 0];
  private watchSize?: ResizeObserver;
  private watchView?: IntersectionObserver;

  /** Seconds a full bake takes. */
  bakeTime = 2.6;
  dragging = false;

  constructor(private o: Options) {
    const gl = o.canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      // Drawn by the processor this would be a slide show; plain letters are better.
      failIfMajorPerformanceCaveat: true,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("WebGL2 is not available");
    this.gl = gl;
    this.now = { ...o.look };
    this.goal = { ...o.look };

    this.ground = linear(o.look.ground);
    o.canvas.addEventListener("webglcontextlost", this.lost);

    // Compiling takes a moment. Where the browser can do it on the side, let it,
    // and carry on once it is finished; the page stays usable meanwhile.
    const blanket = o.look.edge !== null;
    const programs = {
      bed: blanket ? this.compile(BED) : null,
      relief: this.compile(relief(blanket)),
      light: this.compile(light(blanket, !!o.toppings)),
    };
    const side = gl.getExtension("KHR_parallel_shader_compile");
    let kneading = true;
    const glyphs = readGlyphs(o.text, o.canvas.getBoundingClientRect());
    const family = getComputedStyle(o.text).fontFamily;
    void prepare(glyphs, family, this.fixed)
      .finally(() => {
        kneading = false;
      })
      .then(() => {
        const [first] = glyphs;
        if (first && o.also)
          return prepare(
            [...o.also].map((ch) => ({ ...first, ch })),
            family,
            this.fixed,
          );
      });
    const wait = () => {
      if (this.dead) return;
      const busy = Object.values(programs).some(
        (p) => p && side && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR),
      );
      if (busy || kneading) {
        setTimeout(wait, 30);
        return;
      }
      try {
        this.start(programs);
      } catch {
        this.dead = true;
        o.onLost?.();
      }
    };
    wait();
  }

  private compile(fragment: string) {
    const gl = this.gl;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    return program;
  }

  private start(programs: Record<"bed" | "relief" | "light", WebGLProgram | null>) {
    const { gl, o } = this;
    // The height maps need more than eight bits. Nearly every browser has one of these.
    const full = gl.getExtension("EXT_color_buffer_float");
    if (!full && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("No float maps");
    const format = full ? gl.RGBA32F : gl.RGBA16F;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    for (const name of ["bed", "relief", "light"] as const) {
      const program = programs[name];
      if (!program) continue;
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s));
        console.error(`Dough: the ${name} step did not compile.`, gl.getProgramInfoLog(program), logs);
        throw new Error("Program did not link");
      }
      const at = new Map<string, WebGLUniformLocation>();
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < count; i++) {
        const id = gl.getActiveUniform(program, i)!.name;
        at.set(id, gl.getUniformLocation(program, id)!);
      }
      gl.useProgram(program);
      for (const [id, unit] of Object.entries(UNIT)) gl.uniform1i(at.get(id) ?? null, unit);
      this.passes[name] = { program, at };
    }

    this.shapeTex = this.texture(UNIT.uShape, gl.LINEAR);
    this.drapeTex = this.texture(UNIT.uDrape, gl.LINEAR);
    this.dentTex = this.texture(UNIT.uDent, gl.LINEAR);
    this.texture(UNIT.uNoise, gl.LINEAR, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NOISE_SIZE, NOISE_SIZE, 0, gl.RGBA, gl.FLOAT, makeNoise());
    this.format = format;
    if (programs.bed) this.bed = this.target(UNIT.uBed);
    this.relief = this.target(UNIT.uRelief);
    this.started = true;

    this.watchSize = new ResizeObserver(() => this.measure());
    this.watchView = new IntersectionObserver(([entry]) => {
      this.visible = !!entry?.isIntersecting;
      if (this.visible) this.wake();
    });
    this.watchSize.observe(o.canvas);
    this.watchSize.observe(o.text);
    this.watchView.observe(o.canvas);
    document.addEventListener("visibilitychange", this.wake);
  }

  private format = 0;

  private target(unit: number): Target {
    const gl = this.gl;
    const tex = this.texture(unit, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, this.format, 4, 4, 0, gl.RGBA, gl.FLOAT, null);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error("No float maps");
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, frame };
  }

  private lost = (e: Event) => {
    e.preventDefault();
    this.dead = true;
    this.o.onLost?.();
  };

  private texture(unit: number, filter: number, wrap: number = this.gl.CLAMP_TO_EDGE) {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return tex;
  }

  /** Text that grows as it goes needs one set of letters, for the largest it gets. */
  private get fixed() {
    return this.o.also ? detail(this.o.text.clientHeight) : undefined;
  }

  /** Reads the text's letters again. Call it after changing the text. */
  measure() {
    if (this.dead || !this.started) return;
    const { canvas, text } = this.o;
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const resized = box.width !== this.width || box.height !== this.height;
    this.width = box.width;
    this.height = box.height;
    this.field = buildField(readGlyphs(text, box), getComputedStyle(text).fontFamily, this.fixed);

    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.shapeTex);
    const shape = this.field?.shape ?? { w: 1, h: 1, data: new Float32Array([0, 0, -99, 0]) };
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, shape.w, shape.h, 0, gl.RGBA, gl.FLOAT, shape.data);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.drapeTex);
    const drape = this.field?.drape ?? { w: 1, h: 1, data: new Float32Array(1) };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, drape.w, drape.h, 0, gl.RED, gl.FLOAT, drape.data);

    const w = Math.max(2, Math.ceil(box.width / DENT_CELL));
    const h = Math.max(2, Math.ceil(box.height / DENT_CELL));
    if (w !== this.dentW || h !== this.dentH) {
      this.dentW = w;
      this.dentH = h;
      this.dents = new Float32Array(w * h);
      this.settle = new Float32Array(w * h);
      this.uploadDents();
    }
    if (resized) this.resize();
    this.unmade = true;
    if (this.field) this.o.onMeasure?.(this.field.size, this.field.baseline);
    this.dirty = true;
    // Draw in the same frame, so a resize never shows a stretched picture.
    this.draw();
    if (this.o.onReady) {
      this.o.onReady();
      this.o.onReady = undefined;
    }
    this.wake();
  }

  private resize() {
    // Enough pixels to look sharp, never more than about two and a half million.
    const most = Math.sqrt(2.6e6 / (this.width * this.height));
    this.dpr = Math.max(0.5, Math.min(window.devicePixelRatio || 1, 2, most) * this.quality);
    const { canvas } = this.o;
    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    const gl = this.gl;
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const [unit, map] of [
      [UNIT.uBed, this.bed],
      [UNIT.uRelief, this.relief],
    ] as const) {
      if (!map) continue;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, map.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, this.format, canvas.width, canvas.height, 0, gl.RGBA, gl.FLOAT, null);
    }
    this.unmade = true;
  }

  private uploadDents() {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.dentTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, this.dentW, this.dentH, 0, gl.RED, gl.FLOAT, this.dents);
  }

  /** Presses a finger in at a point given in CSS pixels inside the canvas. */
  poke(x: number, y: number, depth: number, size = 1) {
    if (!this.field || this.o.still) return;
    if (this.cam) {
      x = this.cam[0] + (x - this.width / 2) / this.cam[2];
      y = this.cam[1] + (y - this.height / 2) / this.cam[2];
    }
    const top = this.field.top;
    const r = (top * 0.42 * size) / DENT_CELL;
    const cx = x / DENT_CELL - 0.5;
    const cy = y / DENT_CELL - 0.5;
    const reach = Math.ceil(r * 3.2);
    // Crust gives a little; dough gives a lot.
    const soft = 1 - this.now.bake * 0.75;
    const limit = top * 0.62 * soft;
    for (let j = Math.max(0, Math.floor(cy - reach)); j <= Math.min(this.dentH - 1, cy + reach); j++) {
      for (let i = Math.max(0, Math.floor(cx - reach)); i <= Math.min(this.dentW - 1, cx + reach); i++) {
        const q = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r);
        // A finger pushes dough down under it and up a little around it.
        const push = Math.exp(-q * 1.1) - 0.16 * Math.exp(-((Math.sqrt(q) - 1.75) ** 2) * 2.4);
        const k = j * this.dentW + i;
        this.dents[k] = Math.max(-top * 0.16, Math.min(limit, this.dents[k]! + push * depth * soft * top));
      }
    }
    this.denting = true;
    this.dirty = true;
    this.wake();
  }

  /** Keeps a finger resting on the dough until `lift`. */
  hold(x: number, y: number, force: number) {
    this.finger = { x, y, force };
    this.wake();
  }

  lift() {
    this.finger = null;
  }

  /** Dough comes back slowly, and fastest where it was pushed furthest. */
  private relax(dt: number) {
    const d = this.dents;
    const w = this.dentW;
    const h = this.dentH;
    const s = this.settle;
    const back = Math.exp(-dt * (0.75 + this.now.bake * 7));
    const level = Math.min(0.24, dt * 3.5);
    let most = 0;
    for (let y = 0; y < h; y++) {
      const up = y ? -w : 0;
      const down = y < h - 1 ? w : 0;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const v = d[i]!;
        const mean = (d[x ? i - 1 : i]! + d[x < w - 1 ? i + 1 : i]! + d[i + up]! + d[i + down]!) * 0.25;
        const out = (v + (mean - v) * level) * back;
        s[i] = out;
        const size = Math.abs(out);
        if (size > most) most = size;
      }
    }
    this.dents = s;
    this.settle = d;
    if (most < 0.08) {
      this.dents.fill(0);
      this.denting = false;
    }
    this.uploadDents();
  }

  /** Moves towards a new look; `jump` goes there at once. */
  set(next: Partial<DoughLook>, jump = false) {
    Object.assign(this.goal, next);
    if (next.topping) this.now.topping = next.topping;
    if (jump || this.o.still) {
      this.now = { ...this.goal };
      this.ground = linear(this.goal.ground);
    }
    this.dirty = true;
    this.wake();
  }

  /** Puts the blanket's edge exactly here (while it is being dragged). */
  drag(edge: number) {
    this.bunch = Math.min(1, this.bunch + Math.abs(edge - (this.now.edge ?? edge)) * 0.006);
    this.now.edge = edge;
    this.goal.edge = edge;
    this.dirty = true;
    this.wake();
  }

  get edge() {
    return this.now.edge ?? 0;
  }

  /** The tallest spot of the dough, in CSS pixels on the canvas. */
  get peak() {
    return this.field?.peak ?? { x: this.width / 2, y: this.height / 2 };
  }

  /** Size of the letters, and where they start. */
  get word() {
    return this.field?.rect ?? { x: 0, y: 0, w: this.width, h: this.height };
  }

  /** Changes the light in the room; `rate` 0 does it at once. */
  shine(light: Light, rate = 2) {
    this.dawn = light;
    this.lightRate = rate;
    if (!rate || this.o.still) this.light = light;
    this.touch();
  }

  /** Looks at one spot from nearer by, or further off. Without a spot it goes back to the whole bed. */
  lookAt(x?: number, y = 0, near = 1) {
    this.cam = x === undefined ? null : [x, y, near];
    this.unmade = true;
    this.touch();
  }

  /** Pulls the blanket over everything (0 to 1), and turns it down over itself (0 to 1). */
  cover(over: number, unroll: number) {
    if (over === this.over && unroll === this.unroll) return;
    this.bunch = Math.min(1, this.bunch + Math.abs(over - this.over) * 1.6);
    this.over = over;
    this.unroll = unroll;
    this.touch();
  }

  /** Lets the picture turn into one plain colour. */
  fade(amount: number, hex: string) {
    if (amount === this.flat[3]) return;
    this.flat = [...linear(hex), amount];
    this.touch();
  }

  /** A jolt: the dough wobbles and comes to rest. */
  jolt(force: number) {
    if (this.o.still) return;
    this.kickSpeed += force * 14;
    this.touch();
  }

  /** The light leans towards the pointer, -1 to 1 each way. */
  glance(x: number, y: number) {
    if (this.o.still) return;
    this.glanceTo = [x, y];
    this.wake();
  }

  private touch() {
    this.dirty = true;
    this.wake();
  }

  /** Called whenever the blanket's edge moves. */
  onEdge?: (edge: number) => void;

  private step(dt: number) {
    const { now, goal } = this;
    let moving = false;
    const move = (key: "rise" | "bake" | "dark" | "flour", rate: number) => {
      const gap = goal[key] - now[key];
      if (Math.abs(gap) < 0.0005) {
        now[key] = goal[key];
        return;
      }
      moving = true;
      now[key] += Math.sign(gap) * Math.min(Math.abs(gap), rate * dt);
    };
    move("bake", 1 / this.bakeTime);
    move("rise", 1 / 1.6);
    move("dark", 1.6);
    move("flour", 1);
    const floor = linear(goal.ground);
    for (let i = 0; i < 3; i++) {
      const gap = floor[i]! - this.ground[i]!;
      if (Math.abs(gap) > 0.001) {
        this.ground[i] = this.ground[i]! + gap * (1 - Math.exp(-dt * 5));
        moving = true;
      } else {
        this.ground[i] = floor[i]!;
      }
    }
    if (now.edge !== null && goal.edge !== null && !this.dragging) {
      const gap = goal.edge - now.edge;
      if (Math.abs(gap) > 0.3) {
        const shift = gap * (1 - Math.exp(-dt * 3.4));
        now.edge += shift;
        this.bunch = Math.min(1, this.bunch + Math.abs(shift) * 0.0035);
        moving = true;
      } else {
        now.edge = goal.edge;
      }
    }
    if (this.light !== this.dawn) {
      this.light = blend(this.light, this.dawn, 1 - Math.exp(-dt * this.lightRate));
      if (same(this.light, this.dawn)) this.light = this.dawn;
      moving = true;
    }
    for (let i = 0; i < 2; i++) {
      const gap = this.glanceTo[i]! - this.look[i]!;
      if (Math.abs(gap) < 0.002) continue;
      this.look[i] = this.look[i]! + gap * (1 - Math.exp(-dt * 4));
      moving = true;
    }
    if (this.kick || this.kickSpeed) {
      this.kickSpeed += (-this.kick * 210 - this.kickSpeed * 5.5) * dt;
      this.kick += this.kickSpeed * dt;
      if (Math.abs(this.kick) + Math.abs(this.kickSpeed) * 0.05 < 0.01) this.kick = this.kickSpeed = 0;
      moving = true;
    }
    if (this.bunch > 0.002) {
      this.bunch *= Math.exp(-dt * 0.9);
      moving = true;
    }
    if (this.finger) this.poke(this.finger.x, this.finger.y, this.finger.force * dt * 60);
    if (this.denting) {
      this.relax(dt);
      moving = true;
    }
    return moving;
  }

  private wake = () => {
    if (this.raf || this.dead || !this.started || !this.visible || document.hidden) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  };

  /** `raf` stays set while this runs, so nothing it calls can start a second loop. */
  private frame = (time: number) => {
    if (this.dead || !this.visible || document.hidden) {
      this.raf = 0;
      return;
    }
    const gap = this.last ? time - this.last : 16.7;
    this.last = time;
    const dt = Math.min(gap / 1000, 0.05);
    const moving = this.step(dt) || this.dragging;
    this.clock += dt;

    // Breathing alone does not need every frame.
    const due = moving || this.dirty || time - this.drawn > 30;
    if (due) {
      this.draw();
      this.drawn = time;
      this.dirty = false;
      // A longer gap than this is a tab coming back, not a slow frame.
      if (gap < 400) this.adapt(gap);
    }
    this.raf = moving || this.dirty || !this.o.still ? requestAnimationFrame(this.frame) : 0;
  };

  /** Gives up some sharpness when the machine cannot keep pace. */
  private adapt(gap: number) {
    if (gap > 26) {
      if (++this.slow > 14 && this.quality > 0.45) {
        this.quality *= 0.82;
        this.slow = 0;
        this.resize();
        this.draw();
      } else if (this.slow > 40) {
        // Still too much for it: keep the picture, drop the breathing.
        this.o.still = true;
      }
    } else if (this.slow > 0) {
      this.slow -= 0.5;
    }
  }

  /** Runs one step over the whole picture, with the numbers it asks for. */
  private run(pass: Pass, into: Target | null, values: Record<string, number | number[]>) {
    const gl = this.gl;
    gl.useProgram(pass.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into?.frame ?? null);
    for (const [name, value] of Object.entries(values)) {
      const at = pass.at.get(name);
      if (!at) continue;
      if (typeof value === "number") gl.uniform1f(at, value);
      else if (value.length === 2) gl.uniform2fv(at, value);
      else if (value.length === 3) gl.uniform3fv(at, value);
      else gl.uniform4fv(at, value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private draw() {
    const { now, field, passes } = this;
    if (!this.width || !this.started || this.dead || !passes.relief || !passes.light) return;
    const top = field?.top ?? 40;
    const r = field?.rect ?? { x: 0, y: 0, w: 1, h: 1 };
    // The pillow reaches from above the word to well under the blanket.
    const head = field ? r.y + top * 0.2 : 0;
    const foot = field ? r.y + r.h * 0.72 : 1;
    const { light, look, cam } = this;
    const dir = [light.dir[0] + look[0]! * 0.3, light.dir[1] + look[1]! * 0.24, light.dir[2]];
    const long = Math.hypot(dir[0]!, dir[1]!, dir[2]!);
    const cuff = Math.max(52, Math.min(124, top * 1.75));
    const edge = now.edge === null ? 1e5 : now.edge + this.over * (-cuff * 2.2 - now.edge);
    const values = {
      uCam: cam ?? [this.width / 2, this.height / 2, 1],
      uKick: this.kick,
      uUnroll: this.unroll * (this.height + cuff * 3),
      uFlat: this.flat,
      uLight: dir.map((v) => v / long),
      uKey: light.key,
      uAir: light.air,
      uBeam: light.beam,
      uGlow: light.glow,
      uFrame: this.o.frame ? 1 : 0,
      uRes: [this.width, this.height],
      uDpr: this.o.canvas.width / this.width,
      uTime: this.clock,
      uRect: [r.x, r.y, r.w, r.h],
      uGrow: field?.grow ?? 0,
      uTop: top,
      uTexel: field ? field.rect.w / field.shape.w : 1,
      uBreath: this.o.still ? 0 : 1 - now.bake,
      uRise: now.rise,
      uBake: now.bake,
      uDark: now.dark,
      uTopping: TOPPINGS[now.topping],
      uFlour: now.flour,
      uEdge: edge,
      uCuff: cuff,
      uBunch: this.bunch,
      uPillow: [this.width / 2, (head + foot) / 2, this.width * 0.487, (foot - head) / 2],
      uStripe: Math.max(38, Math.min(78, this.width * 0.052), this.width * 0.034),
      uGround: this.ground,
      ...COLORS,
    };
    if (this.unmade && this.bed && passes.bed) {
      this.run(passes.bed, this.bed, values);
      this.unmade = false;
    }
    this.run(passes.relief, this.relief, values);
    this.run(passes.light, null, values);
    if (now.edge !== null) this.onEdge?.(edge);
  }

  /** The dough as it looks now, as a picture file. */
  picture(): Promise<Blob | null> {
    const { light } = this;
    this.light = DAY;
    this.draw();
    this.light = light;
    this.touch();
    return new Promise((done) => this.o.canvas.toBlob(done, "image/png"));
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.watchSize?.disconnect();
    this.watchView?.disconnect();
    document.removeEventListener("visibilitychange", this.wake);
    this.o.canvas.removeEventListener("webglcontextlost", this.lost);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.o.canvas.remove();
  }
}
