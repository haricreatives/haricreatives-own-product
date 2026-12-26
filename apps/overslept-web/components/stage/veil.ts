import { VERTEX } from "@/components/dough/shaders";
import { makeNoise, NOISE_SIZE } from "@/components/dough/noise";
import { easeOut, shoot, smooth } from "@/lib/motion";
import { BLIND, JAM } from "./veil-shaders";

export type VeilKind = "jam" | "blind";

interface Pass {
  program: WebGLProgram;
  at: Record<string, WebGLUniformLocation | null>;
}

const UNIFORMS = ["uRes", "uDpr", "uTime", "uAt", "uSway", "uStripe", "uNoise"];

/** One see-through picture over the whole window: what passes between two scenes. */
export class Veil {
  private gl: WebGL2RenderingContext;
  private programs = new Map<VeilKind, WebGLProgram>();
  private passes = new Map<VeilKind, Pass>();
  private kind: VeilKind | null = null;
  private at = 0;
  private sway = 0;
  private before = 0;
  private raf = 0;
  private last = 0;
  private quality = 1;
  private slow = 0;
  private playing = false;
  private dead = false;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) throw new Error("WebGL2 is not available");
    this.gl = gl;
    canvas.addEventListener("webglcontextlost", () => {
      this.dead = true;
      canvas.hidden = true;
    });
    addEventListener("resize", this.fit);
  }

  /** Gets both ready in a quiet moment, so the first one does not stutter. */
  prepare() {
    const { gl } = this;
    for (const [kind, source] of [
      ["jam", JAM],
      ["blind", BLIND],
    ] as const) {
      const program = gl.createProgram()!;
      for (const [type, text] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, source],
      ] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, text);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.bindAttribLocation(program, 0, "a");
      gl.linkProgram(program);
      this.programs.set(kind, program);
    }
    const side = gl.getExtension("KHR_parallel_shader_compile");
    const wait = () => {
      if (this.dead) return;
      if (
        side &&
        [...this.programs.values()].some((p) => !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR))
      ) {
        setTimeout(wait, 60);
        return;
      }
      this.finish();
    };
    wait();
  }

  private finish() {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NOISE_SIZE, NOISE_SIZE, 0, gl.RGBA, gl.FLOAT, makeNoise());
    for (const [kind, program] of this.programs) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s));
        console.error(`Veil: ${kind} did not compile.`, gl.getProgramInfoLog(program), logs);
        continue;
      }
      this.passes.set(kind, {
        program,
        at: Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])),
      });
    }
    this.fit();
  }

  get ready() {
    return !this.dead && this.passes.size === 2;
  }

  private fit = () => {
    const { canvas } = this;
    const w = innerWidth;
    const h = canvas.clientHeight || innerHeight;
    const dpr = Math.max(
      0.5,
      Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(1.9e6 / (w * h))) * this.quality,
    );
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (this.kind) this.draw();
  };

  /** Puts one of them at a point of its way across. At either end it is gone. */
  show(kind: VeilKind, at: number) {
    if (this.playing) return;
    this.put(kind, at);
  }

  private put(kind: VeilKind, at: number) {
    if (at <= 0 || at >= 1 || !this.ready) {
      if (this.kind === kind) {
        this.kind = null;
        this.canvas.hidden = true;
      }
      return;
    }
    if (this.kind !== kind) {
      this.before = at;
      this.sway = 0;
    }
    this.kind = kind;
    this.at = at;
    if (this.canvas.hidden) {
      this.canvas.hidden = false;
      this.fit();
    }
    if (!this.raf) {
      this.last = 0;
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  /** Runs one all the way, and calls `behind` while the page is out of sight. */
  play(kind: VeilKind, behind: () => void) {
    if (this.playing || !this.ready) {
      behind();
      return;
    }
    this.playing = true;
    let there = false;
    const DOWN = 0.62;
    const REST = 0.1;
    const UP = 0.72;
    shoot(
      DOWN + REST + UP,
      (s) => {
        if (s < DOWN) this.put(kind, 0.001 + 0.499 * smooth(s / DOWN));
        else {
          if (!there) {
            there = true;
            this.put(kind, 0.5);
            behind();
          }
          if (s > DOWN + REST) this.put(kind, 0.5 + 0.4999 * easeOut((s - DOWN - REST) / UP) ** 1.4);
        }
      },
      () => {
        this.put(kind, 1);
        this.playing = false;
      },
    );
  }

  private frame = (time: number) => {
    this.raf = 0;
    if (!this.kind || this.dead) return;
    const gap = this.last ? time - this.last : 16.7;
    this.last = time;
    const dt = Math.min(gap / 1000, 0.05);
    const speed = (this.at - this.before) / dt;
    this.before = this.at;
    this.sway += (Math.max(-1, Math.min(1, speed * 0.9)) - this.sway) * (1 - Math.exp(-dt * 7));
    if (gap > 26 && gap < 400 && ++this.slow > 10 && this.quality > 0.4) {
      this.quality *= 0.8;
      this.slow = 0;
      this.fit();
    } else {
      this.draw();
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  private draw() {
    const pass = this.kind && this.passes.get(this.kind);
    if (!pass) return;
    const { gl, canvas } = this;
    const { at } = pass;
    const w = innerWidth;
    const dpr = canvas.width / w;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(pass.program);
    gl.uniform2f(at.uRes!, w, canvas.height / dpr);
    gl.uniform1f(at.uDpr!, dpr);
    gl.uniform1f(at.uTime!, performance.now() / 1000);
    gl.uniform1f(at.uAt!, this.at);
    gl.uniform1f(at.uSway!, this.sway);
    gl.uniform1f(at.uStripe!, Math.max(38, Math.min(78, w * 0.052), w * 0.034));
    gl.uniform1i(at.uNoise!, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.fit);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
