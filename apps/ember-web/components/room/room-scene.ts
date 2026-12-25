import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { gsap } from "gsap";
import { BASE_PATH } from "../../zone";
import { roomTables } from "./room-data";
import * as glsl from "./room-shaders";

/**
 * The live room. Geometry and light were made in Blender (tools/room); this
 * file places the eight tables, mixes the baked light layers and moves the
 * camera. React never renders per frame: the page calls the few methods on the
 * returned object and this loop does the rest.
 */

export type TableState = { taken: boolean; label: string | null };
export type SafeArea = { top: number; right: number; bottom: number; left: number };

export type RoomScene = {
  setTables(states: TableState[], instant?: boolean): void;
  setTime(minutes: number): void;
  setParty(guests: number): void;
  setHover(index: number | null): void;
  setSafeArea(area: SafeArea): void;
  /** Open on the hearth, then crane up past the fan to the roof. `short` only does the last few metres. */
  playIntro(onRoof: () => void, short?: boolean): void;
  skipIntro(): void;
  toRoof(onDone?: () => void): void;
  toTable(index: number, onDone?: () => void): void;
  dispose(): void;
};

const FILES = `${BASE_PATH}/room`;
const COUNT = roomTables.length;
const ROOF = 14.5;
const FAN_Y = 9;
const FAN_AT = { x: 0, z: -0.1 };
const RAD = Math.PI / 180;

/** Hearth and window light on each table's floor, relative to the table that was baked (printed by encode_room.py). */
type RGB = [number, number, number];
const TINT: RGB[] = [[0.59, 0.34, 0.22], [3.48, 1.96, 1.05], [1.34, 1.02, 0.92], [3.03, 3.76, 5.17], [0.94, 0.79, 0.74], [1, 1, 1], [0.22, 0.16, 0.14], [1.07, 1.17, 1.24]];
const DUSK: RGB[] = [[0.87, 1.28, 2.63], [0.2, 0.24, 0.36], [0.01, 0.01, 0.02], [0.01, 0.01, 0.01], [0.03, 0.03, 0.04], [0.55, 0.64, 0.93], [1.43, 1.88, 3.39], [0.18, 0.29, 0.65]];
/** Table tops sit above the floor and carry their own candle, so they vary less than the floor does. */
const soften = (c: RGB) => new THREE.Vector3(...(c.map((v) => v ** 0.5) as RGB));

/** RANGE in tools/room/encode_room.py. */
const RANGE = { roomBase: 2, roomWindow: 1, leavesBase: 0.6, leavesWindow: 0.6, setBase: 0.8, setSpots: 1.2, chairBase: 0.35, chairSpots: 0.5 };

const SEAT = 0.9;
const CHAIR_TURN = [2.5, -4, 1.5, 5];
/** Which chairs are drawn out for 1, 2, 3 or 4 guests (seat order: NE, NW, SW, SE). */
const SEATED = [[2], [2, 0], [2, 0, 3], [0, 1, 2, 3]];

type Part = { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 };
type Pose = { x: number; y: number; z: number; pitch: number; yaw: number; half: number; mx: number; my: number };

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2"));
  } catch {
    return false;
  }
}

export async function createRoomScene(
  canvas: HTMLCanvasElement,
  hotspots: HTMLElement[],
  options: { still: boolean; onProgress: (share: number) => void; signal: AbortSignal },
): Promise<RoomScene> {
  const { still, onProgress, signal } = options;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", alpha: false });
  renderer.setClearColor(0x050302, 1);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the shaders write display values themselves
  renderer.toneMapping = THREE.NoToneMapping;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700 || matchMedia("(pointer: coarse)").matches;
  const tier = small || renderer.capabilities.maxTextureSize < 4096 ? "lo" : "hi";

  // ------------------------------------------------------------- loading --
  const images = {
    floorBase: `${tier}/floor-base`, floorSpots: `${tier}/floor-spots`, floorWindow: `${tier}/floor-window`,
    roomBase: `${tier}/room-base`, roomWindow: `${tier}/room-window`,
    leavesBase: `${tier}/leaves-base`, leavesWindow: `${tier}/leaves-window`,
    setBase: `${tier}/tableset-base`, setSpots: `${tier}/tableset-spots`,
    chairBase: `${tier}/chairs-base`, chairSpots: `${tier}/chairs-spots`,
    fan: "fan",
  } as const;
  const models = ["room", "leaves", "tableset", "chair", "glasses"] as const;
  let done = 0;
  const total = Object.keys(images).length + models.length;
  const step = <T,>(v: T) => {
    onProgress(++done / total);
    return v;
  };

  const get = async (path: string) => {
    const res = await fetch(`${FILES}/${path}`, { signal });
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return res;
  };
  const texture = async (path: string) => {
    const blob = await (await get(`${path}.webp`)).blob();
    const bitmap = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const t = new THREE.Texture(bitmap as unknown as HTMLImageElement);
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    return t;
  };
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model = async (name: string): Promise<Part> => {
    const file = await gltf.parseAsync(await (await get(`${name}.glb`)).arrayBuffer(), "");
    let mesh: THREE.Mesh | undefined;
    file.scene.updateMatrixWorld(true);
    file.scene.traverse((o) => {
      if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh;
    });
    if (!mesh) throw new Error(`${name}: no mesh`);
    return { geometry: mesh.geometry, matrix: mesh.matrixWorld.clone() };
  };

  const imageKeys = Object.keys(images) as (keyof typeof images)[];
  let texList: THREE.Texture[];
  let modelList: Part[];
  try {
    [texList, modelList] = await Promise.all([
      Promise.all(imageKeys.map((k) => texture(images[k]).then(step))),
      Promise.all(models.map((n) => model(n).then(step))),
    ]);
    signal.throwIfAborted();
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const tex = Object.fromEntries(imageKeys.map((k, i) => [k, texList[i]])) as Record<keyof typeof images, THREE.Texture>;
  const [room, leaves, tableset, chair, glasses] = modelList as [Part, Part, Part, Part, Part];

  // -------------------------------------------------------------- shared --
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.08, 60);
  const light = new Float32Array(COUNT).fill(0);
  const flame = new Float32Array(COUNT).fill(1);
  const u = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uMid: { value: new THREE.Vector2() },
    uExposure: { value: 1 },
    uTime: { value: 0 },
    uFlick: { value: 0 },
    uBase: { value: 1 },
    uWindow: { value: 0.3 },
    uLight: { value: light },
    uFlame: { value: flame },
    uFan: { value: 0.4 },
    uFocus: { value: ROOF },
    uSoft: { value: 0 },
    uStill: { value: still ? 1 : 0 },
    uPx: { value: 1000 },
  };
  const disposables: { dispose(): void }[] = [...texList, ...modelList.map((m) => m.geometry)];
  const material = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: Partial<THREE.ShaderMaterialParameters> = {}) => {
    const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...u, ...uniforms }, toneMapped: false, ...extra });
    disposables.push(m);
    return m;
  };
  const add = (geometry: THREE.BufferGeometry, m: THREE.Material, order = 0) => {
    const mesh = new THREE.Mesh(geometry, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    scene.add(mesh);
    disposables.push(geometry);
    return mesh;
  };

  // --------------------------------------------------------- the building --
  const tablesAt = roomTables.map((t) => new THREE.Vector3(t.x, 0, -t.y));
  const floor = add(
    new THREE.PlaneGeometry(15.2, 10.4).rotateX(-Math.PI / 2).translate(0, 0, -0.4),
    material(glsl.floorVert, glsl.floorFrag, {
      tBase: { value: tex.floorBase }, tSpots: { value: tex.floorSpots }, tWindow: { value: tex.floorWindow },
      tFan: { value: tex.fan }, uTables: { value: tablesAt },
    }),
    2,
  );
  floor.matrixAutoUpdate = false;

  const shell = (part: Part, base: THREE.Texture, win: THREE.Texture, r0: number, r1: number, side: THREE.Side) => {
    const mesh = add(
      part.geometry,
      material(glsl.roomVert, glsl.roomFrag, { tBase: { value: base }, tWindow: { value: win }, uBaseRange: { value: r0 }, uWindowRange: { value: r1 } }, { side }),
      1,
    );
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(part.matrix);
    mesh.matrixWorldNeedsUpdate = true;
  };
  shell(room, tex.roomBase, tex.roomWindow, RANGE.roomBase, RANGE.roomWindow, THREE.FrontSide);
  shell(leaves, tex.leavesBase, tex.leavesWindow, RANGE.leavesBase, RANGE.leavesWindow, THREE.DoubleSide);

  const outside = material(glsl.floorVert, glsl.skyFrag, {});
  add(new THREE.PlaneGeometry(9, 5).rotateY(Math.PI / 2).translate(-9.6, 2.4, 0), outside, 3);
  add(new THREE.PlaneGeometry(1.7, 9).rotateX(-Math.PI / 2).translate(-8.8, -0.02, 0), outside, 3);

  // ---------------------------------------------------------- the tables --
  const setUniforms = {
    uTint: { value: TINT.map(soften) },
    uDusk: { value: DUSK.map((c) => new THREE.Vector3(...c).multiplyScalar(0.45)) },
  };
  const instanced = (part: Part, m: THREE.Material, per: number, order: number) => {
    const g = part.geometry;
    const n = COUNT * per;
    g.setAttribute("aTable", new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => Math.floor(i / per)), 1));
    g.setAttribute("aSeat", new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i % per), 1));
    const mesh = new THREE.InstancedMesh(g, m, n);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    scene.add(mesh);
    disposables.push(mesh);
    return mesh;
  };
  const tops = instanced(
    tableset,
    material(glsl.setVert, glsl.setFrag, { ...setUniforms, tBase: { value: tex.setBase }, tSpots: { value: tex.setSpots }, uBaseRange: { value: RANGE.setBase }, uSpotsRange: { value: RANGE.setSpots }, uSeats: { value: 1 } }),
    1, 0,
  );
  const chairs = instanced(
    chair,
    material(glsl.setVert, glsl.setFrag, { ...setUniforms, tBase: { value: tex.chairBase }, tSpots: { value: tex.chairSpots }, uBaseRange: { value: RANGE.chairBase }, uSpotsRange: { value: RANGE.chairSpots }, uSeats: { value: 4 } }),
    4, 0,
  );
  const additive = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } as const;
  const glass = instanced(glasses, material(glsl.glassVert, glsl.glassFrag, {}, { ...additive, side: THREE.DoubleSide }), 1, 6);

  const flameGeo = new THREE.PlaneGeometry(1, 1);
  flameGeo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(Float32Array.from({ length: COUNT }, (_, i) => i * 1.93), 1));
  const flames = new THREE.InstancedMesh(flameGeo, material(glsl.flameVert, glsl.flameFrag, {}, { ...additive, side: THREE.DoubleSide }), COUNT);
  flames.frustumCulled = false;
  flames.renderOrder = 7;
  scene.add(flames);
  disposables.push(flameGeo, flames);

  const GLOWS = COUNT + 3;
  const glowGeo = new THREE.BufferGeometry();
  const glowPos = new THREE.BufferAttribute(new Float32Array(GLOWS * 3), 3);
  glowGeo.setAttribute("position", glowPos);
  glowGeo.setAttribute("aPhase", new THREE.BufferAttribute(Float32Array.from({ length: GLOWS }, (_, i) => i * 1.93), 1));
  glowGeo.setAttribute("aSize", new THREE.BufferAttribute(Float32Array.from({ length: GLOWS }, (_, i) => (i < COUNT ? 0.62 : 3.0)), 1));
  glowGeo.setAttribute("aColor", new THREE.BufferAttribute(Float32Array.from({ length: GLOWS * 3 }, (_, i) => (i < COUNT * 3 ? [0.42, 0.22, 0.08] : [0.20, 0.075, 0.018])[i % 3]!), 3));
  [-0.75, 0, 0.75].forEach((x, i) => glowPos.setXYZ(COUNT + i, x, 0.35, -5.95));
  const glows = new THREE.Points(glowGeo, material(glsl.glowVert, glsl.glowFrag, {}, { ...additive, depthTest: false }));
  glows.frustumCulled = false;
  glows.renderOrder = 8;
  scene.add(glows);
  disposables.push(glowGeo);

  // ------------------------------------------------------------- runners --
  await document.fonts?.load(`600 100px ${headFont()}`).catch(() => undefined);
  const runnerGeo = new THREE.PlaneGeometry(1, 1, 180, 1);
  disposables.push(runnerGeo);
  const runners = roomTables.map((_, i) => {
    const ink = document.createElement("canvas");
    ink.width = 1400;
    ink.height = 300;
    const map = new THREE.CanvasTexture(ink);
    map.anisotropy = 8;
    disposables.push(map);
    const uniforms = {
      tInk: { value: map },
      uCandle: { value: new THREE.Vector3() },
      uHide: { value: new THREE.Color(0.075, 0.022, 0.016) },
      uRoll: { value: 0 },
      uGlow: { value: 1 },
      uSpot: { value: 0 },
      uWide: { value: 0.3 },
    };
    const mesh = add(runnerGeo, material(glsl.runnerVert, glsl.runnerFrag, uniforms, { side: THREE.DoubleSide, transparent: true }), 4 + i * 0.01);
    mesh.visible = false;
    return { mesh, uniforms, ink, map, label: "", shown: false };
  });

  // The canvas is written mirrored along v, because PlaneGeometry's +y becomes +z (towards the reader).
  function print(i: number, label: string | null) {
    const r = runners[i]!;
    const key = label ?? "";
    if (r.label === key && r.shown) return;
    r.label = key;
    r.shown = true;
    const c = r.ink.getContext("2d")!;
    const { width: w, height: h } = r.ink;
    c.fillStyle = "#000";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.62)";
    c.lineWidth = 3;
    c.strokeRect(14, 26, w - 28, h - 52);
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    const font = headFont();
    if (label) {
      c.font = `500 50px ${font}`;
      c.fillText("Reserved for", w / 2, 82);
      let size = 184;
      do c.font = `600 ${size}px ${font}`;
      while (c.measureText(label).width > w - 260 && (size -= 6) > 60);
      c.fillText(label, w / 2, 238);
    } else {
      c.font = `600 236px ${font}`;
      const wide = c.measureText("Reserved").width;
      if (wide > w - 200) c.font = `600 ${Math.floor((236 * (w - 200)) / wide)}px ${font}`;
      c.fillText("Reserved", w / 2, 226);
    }
    r.map.needsUpdate = true;
  }

  // ----------------------------------------------------------------- fan --
  const fanUniforms = { tFan: { value: tex.fan }, uOpacity: { value: 0 } };
  const fan = add(new THREE.PlaneGeometry(2.5, 2.5).rotateX(-Math.PI / 2), material(glsl.fanVert, glsl.fanFrag, fanUniforms, { transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }), 20);
  fan.position.set(FAN_AT.x, FAN_Y, FAN_AT.z);

  // ------------------------------------------------------------- placing --
  let yaw = 0; // screen rotation: 0 for landscape, 90 degrees for tall screens
  const pull = new Float32Array(COUNT * 4);
  const pullTo = new Float32Array(COUNT * 4);
  const mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), mC = new THREE.Matrix4();
  const setBase = roomTables.map(() => new THREE.Matrix4());

  function placeChairs() {
    for (let t = 0; t < COUNT; t++)
      for (let s = 0; s < 4; s++) {
        const p = pull[t * 4 + s]!;
        mA.copy(setBase[t]!).multiply(mB.makeRotationY((45 + 90 * s) * RAD)).multiply(mB.makeTranslation(SEAT + p * 0.13, 0, 0));
        mA.multiply(mB.makeRotationY((CHAIR_TURN[s]! + p * (s % 2 ? -9 : 9)) * RAD)).multiply(chair.matrix);
        chairs.setMatrixAt(t * 4 + s, mA);
      }
    chairs.instanceMatrix.needsUpdate = true;
  }

  function placeTables() {
    roomTables.forEach((t, i) => {
      setBase[i]!.makeRotationY(t.turn * RAD + yaw).setPosition(t.x, 0, -t.y);
      tops.setMatrixAt(i, mC.copy(setBase[i]!).multiply(tableset.matrix));
      glass.setMatrixAt(i, mC.copy(setBase[i]!).multiply(glasses.matrix));
      const wick = new THREE.Vector3(0, 0.792, -0.3).applyMatrix4(setBase[i]!);
      flames.setMatrixAt(i, mC.makeTranslation(wick.x, wick.y, wick.z));
      glowPos.setXYZ(i, wick.x, wick.y + 0.02, wick.z);
      const r = runners[i]!;
      r.mesh.matrixAutoUpdate = false;
      r.mesh.matrix.copy(setBase[i]!);
      r.mesh.matrixWorldNeedsUpdate = true;
      r.uniforms.uCandle.value.set(wick.x, wick.y + 0.045, wick.z);
    });
    [tops, glass, flames].forEach((m) => (m.instanceMatrix.needsUpdate = true));
    glowPos.needsUpdate = true;
    placeChairs();
  }

  // -------------------------------------------------------------- camera --
  // `half` is the tangent of half the vertical angle; mx/my shift the picture so
  // its centre sits in the part of the screen the panels leave free (pixels).
  const pose: Pose = { x: 0, y: ROOF, z: 0, pitch: -90 * RAD, yaw: 0, half: 0.4, mx: 0, my: 0 };
  let safe: SafeArea = { top: 0, right: 0, bottom: 0, left: 0 };
  let W = 1, H = 1;
  let at: number | null = null; // table in view, or null for the roof
  let intro: gsap.core.Timeline | null = null;
  let move: gsap.core.Tween | gsap.core.Timeline | null = null;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const centre = () => ({ mx: (safe.left - safe.right) / 2, my: (safe.top - safe.bottom) / 2 });

  function roofPose(): Pose {
    const w = Math.max(120, W - safe.left - safe.right), h = Math.max(120, H - safe.top - safe.bottom);
    const tall = yaw !== 0;
    const px = Math.min(w / (tall ? 8.9 : 14.6), h / (tall ? 14.5 : 9.35));
    return { x: 0, y: ROOF, z: tall ? 0.07 : -0.3, pitch: -90 * RAD, yaw, half: H / 2 / px / (ROOF - 0.75), ...centre() };
  }

  function tablePose(i: number): Pose {
    const t = tablesAt[i]!;
    const w = Math.max(120, W - safe.left - safe.right), h = Math.max(120, H - safe.top - safe.bottom);
    const D = 3.3;
    let pitch = -50 * RAD, x = 0, z = 0;
    // lean over further where a wall is in the way
    for (; pitch > -80 * RAD; pitch -= 2 * RAD) {
      const out = Math.cos(pitch) * D;
      x = t.x + Math.sin(yaw) * out;
      z = t.z + Math.cos(yaw) * out;
      if (x > -7.2 && x < 7.0 && z > -5.2 && z < 5.15) break;
    }
    const px = Math.min(w / 2.75, h / 2.15);
    return { x, y: 0.7 - Math.sin(pitch) * D, z, pitch, yaw, half: H / 2 / px / D, ...centre() };
  }

  const stop = () => {
    intro?.kill();
    intro = null;
    move?.kill();
    move = null;
  };

  const current = () => (at === null ? roofPose() : tablePose(at));

  function layout() {
    const box = canvas.parentElement!.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    W = box.width;
    H = box.height;
    const next = H > W * 1.05 ? Math.PI / 2 : 0;
    if (next !== yaw) {
      yaw = next;
      placeTables();
    }
    runners.forEach((r) => (r.uniforms.uWide.value = yaw ? 0.34 : 0.3));
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    u.uRes.value.set(W * ratio, H * ratio);
    if (!intro && !move) Object.assign(pose, current());
  }

  function go(target: Pose, duration: number, onDone?: () => void) {
    stop();
    if (still || duration === 0) {
      Object.assign(pose, target);
      onDone?.();
      return;
    }
    // down: fall first, then lean in. up: lean back first, then rise.
    const down = target.y < pose.y;
    const tl = gsap.timeline({ onComplete: () => { move = null; onDone?.(); } });
    tl.to(pose, { y: target.y, duration, ease: down ? "power3.inOut" : "power2.inOut" }, 0)
      .to(pose, { x: target.x, z: target.z, yaw: target.yaw, duration: duration * 0.92, ease: "power2.inOut" }, 0)
      .to(pose, { pitch: target.pitch, duration: duration * 0.72, ease: "power2.inOut" }, down ? duration * 0.28 : 0)
      .to(pose, { half: target.half, mx: target.mx, my: target.my, duration, ease: "power2.inOut" }, 0);
    move = tl;
  }

  // ------------------------------------------------------ state per table --
  let states: TableState[] = roomTables.map(() => ({ taken: false, label: null }));
  let hover: number | null = null;
  let party = 2;
  // Until the camera nears the roof every table looks free; then the runners roll out.
  let held = true;
  const target = new Float32Array(COUNT);

  function aim() {
    for (let i = 0; i < COUNT; i++) {
      const s0 = held ? { taken: false, label: null } : states[i]!;
      const lit = s0.taken ? (s0.label ? 0.75 : 0.10) : 1;
      target[i] = at === null ? lit * (hover === i ? 1.45 : hover !== null && !s0.taken ? 0.72 : 1) : at === i ? Math.max(lit, s0.label ? 0.95 : 0) * 1.12 : lit * 0.42;
      const drawn = at === i && !(s0.taken && !s0.label) ? SEATED[Math.min(4, Math.max(1, party)) - 1]! : [];
      for (let s = 0; s < 4; s++) pullTo[i * 4 + s] = drawn.includes(s) ? 1 : 0;
    }
  }

  function setTables(next: TableState[], instant = false) {
    states = next;
    next.forEach((s, i) => {
      const r = runners[i]!;
      const roll = r.uniforms.uRoll;
      if (s.taken) print(i, s.label);
      gsap.killTweensOf(roll);
      const to = s.taken && !held ? 1 : 0;
      if (still || instant) roll.value = to;
      else if (roll.value !== to)
        gsap.to(roll, { value: to, duration: (s.label ? 1.9 : 1.15) * Math.max(0.45, Math.abs(to - roll.value)), delay: s.label ? 0.15 : i * 0.09, ease: s.taken ? "power2.inOut" : "power2.in" });
    });
    aim();
  }

  const release = () => {
    if (!held) return;
    held = false;
    setTables(states, still);
  };

  // --------------------------------------------------------------- frame --
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75);
  let raf = 0, last = 0, clock = 0, seen = true, live = true;
  let slow = 0, frames = 0;
  let windowTo = 0.3;
  const centrePoint = new THREE.Vector3(), edge = new THREE.Vector3();

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    // step the resolution down if this machine cannot keep up
    if (last && now - last < 400) {
      slow += now - last;
      if (++frames === 45) {
        if (slow / frames > 24 && ratio > 0.8) {
          ratio = Math.max(0.8, ratio * 0.8);
          layout();
        }
        slow = frames = 0;
      }
    }
    last = now;
    if (!still) clock += dt;
    draw(dt);
  }

  function draw(dt: number) {
    const ease = (k: number) => (still ? 1 : 1 - Math.exp(-dt * k));
    u.uTime.value = clock;
    u.uFlick.value = still ? 0 : 0.10 * Math.sin(clock * 5.1) + 0.07 * Math.sin(clock * 11.7 + 1) + 0.05 * Math.sin(clock * 2.3 + 2);
    u.uFan.value = fan.rotation.y = still ? 0.4 : 0.4 - clock * 0.62;
    u.uWindow.value += (windowTo - u.uWindow.value) * ease(2.2);
    for (let i = 0; i < COUNT; i++) {
      const now = (light[i]! += (target[i]! - light[i]!) * ease(4.5));
      const lick = (flame[i] = still ? 1 : 1 + 0.05 * Math.sin(clock * 7.3 + i * 1.93) + 0.04 * Math.sin(clock * 13.1 + i * 5.2));
      const r = runners[i]!;
      r.uniforms.uSpot.value = now;
      r.uniforms.uGlow.value = lick;
      r.mesh.visible = r.uniforms.uRoll.value > 0.004;
    }
    let moved = false;
    for (let i = 0; i < pull.length; i++) {
      const d = pullTo[i]! - pull[i]!;
      if (Math.abs(d) > 0.002) {
        pull[i]! += d * ease(3.6);
        moved = true;
      }
    }
    if (moved) placeChairs();

    // A small shift with the pointer. On the roof the picture is re-centred so
    // the tables hold still and only the fan and walls slide past them.
    pointer.x += (pointer.tx - pointer.x) * ease(2.6);
    pointer.y += (pointer.ty - pointer.y) * ease(2.6);
    const up = THREE.MathUtils.smoothstep(pose.y, 6, ROOF);
    const drift = still ? 0 : 1;
    const sx = (pointer.x * 0.55 + Math.sin(clock * 0.23) * 0.10) * drift;
    const sy = (pointer.y * 0.40 + Math.cos(clock * 0.19) * 0.08) * drift;
    const cy = Math.cos(pose.yaw), sn = Math.sin(pose.yaw);
    const near = (1 - up) * 0.22;
    const ox = sx * (up + near), oz = sy * (up + near * 0.4);
    camera.position.set(pose.x + ox * cy + oz * sn, pose.y, pose.z - ox * sn + oz * cy);
    camera.rotation.set(pose.pitch, pose.yaw + (1 - up) * sx * 0.045, 0, "YXZ");
    camera.aspect = W / H;
    camera.fov = (2 * Math.atan(pose.half)) / RAD;
    const px = H / 2 / pose.half / Math.max(0.5, pose.y - 0.75);
    camera.setViewOffset(W, H, -pose.mx - ox * px * up, -pose.my - oz * px * up, W, H);
    camera.updateMatrixWorld();

    const gap = pose.y - FAN_Y;
    fanUniforms.uOpacity.value = 0.97 * THREE.MathUtils.smoothstep(gap, 0.25, 3.2);
    fan.visible = gap > 0.25;
    u.uSoft.value = 1 - THREE.MathUtils.smoothstep(pose.y, 3.2, 9);
    u.uFocus.value = 4.1;
    u.uMid.value.set((W / 2 + pose.mx) * ratio, (H / 2 - pose.my) * ratio);
    u.uPx.value = (H * ratio) / 2 / pose.half;
    renderer.render(scene, camera);

    // keep the real buttons over their tables
    if (up > 0.98) {
      for (let i = 0; i < COUNT; i++) {
        const t = tablesAt[i]!;
        centrePoint.set(t.x, 0.75, t.z).project(camera);
        edge.set(t.x + 1.22 * cy, 0.75, t.z - 1.22 * sn).project(camera);
        const x = ((centrePoint.x + 1) / 2) * W, y = ((1 - centrePoint.y) / 2) * H;
        const r = Math.abs(((edge.x - centrePoint.x) / 2) * W);
        const el = hotspots[i]!;
        el.style.width = el.style.height = `${(r * 2).toFixed(0)}px`;
        el.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`;
      }
    }
  }

  const wake = () => {
    const should = live && seen && !document.hidden;
    if (should && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!should && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const view = new IntersectionObserver(([e]) => {
    seen = Boolean(e?.isIntersecting);
    wake();
  });
  const size = new ResizeObserver(layout);

  // upload textures one per frame so the page never stalls on them
  placeTables();
  for (const t of texList) {
    if (signal.aborted) break;
    renderer.initTexture(t);
    await new Promise((r) => requestAnimationFrame(r));
  }
  layout();
  await renderer.compileAsync(scene, camera).catch(() => undefined);
  const dispose = () => {
    live = false;
    wake();
    stop();
    runners.forEach((r) => gsap.killTweensOf(r.uniforms.uRoll));
    view.disconnect();
    size.disconnect();
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("visibilitychange", wake);
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
  };
  if (signal.aborted) {
    dispose();
    signal.throwIfAborted();
  }
  view.observe(canvas);
  size.observe(canvas.parentElement!);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", wake);
  aim();
  wake();

  let roofed: (() => void) | null = null;
  const land = () => {
    const f = roofed;
    roofed = null;
    f?.();
  };

  return {
    setTables,
    setTime(minutes) {
      // dusk until about seven, then night
      windowTo = 0.04 + 0.44 * (1 - THREE.MathUtils.smoothstep(minutes, 16 * 60, 20.5 * 60));
    },
    setParty(guests) {
      party = guests;
      aim();
    },
    setHover(index) {
      hover = index;
      aim();
    },
    setSafeArea(next) {
      safe = next;
      if (!intro && !move) Object.assign(pose, current());
    },
    playIntro(onRoof, short = false) {
      const end = roofPose();
      at = null;
      aim();
      if (still) {
        Object.assign(pose, end);
        release();
        onRoof();
        return;
      }
      roofed = onRoof;
      if (short) {
        Object.assign(pose, end, { y: 10.4 });
        intro = gsap.timeline({ onComplete: () => { intro = null; Object.assign(pose, roofPose()); land(); } }).to(pose, { y: end.y, duration: 1.8, ease: "power3.out" }).call(release, undefined, 0.35);
        return;
      }
      Object.assign(pose, { x: 0.25, y: 1.42, z: -0.75, pitch: -9 * RAD, yaw: 0.05, half: W > H ? 0.46 : 0.72, mx: W > 900 ? W * 0.15 : 0, my: 0 });
      intro = gsap
        .timeline({ onComplete: () => { intro = null; Object.assign(pose, roofPose()); land(); } })
        .to(pose, { x: 0, y: 1.72, z: -0.95, pitch: -15 * RAD, yaw: 0, duration: 1.7, ease: "sine.inOut" }, 0)
        .to(pose, { y: end.y, duration: 4.3, ease: "power2.inOut" }, 1.35)
        .to(pose, { z: end.z, duration: 3.6, ease: "sine.inOut" }, 1.35)
        .to(pose, { pitch: end.pitch, duration: 2.7, ease: "sine.inOut" }, 1.35)
        .to(pose, { yaw: end.yaw, duration: 3.4, ease: "sine.inOut" }, 1.9)
        .to(pose, { half: end.half, mx: end.mx, my: end.my, duration: 3.2, ease: "sine.inOut" }, 2.2)
        .call(release, undefined, 4.3)
        .call(() => land(), undefined, 4.7);
    },
    skipIntro() {
      if (!intro) return;
      go(roofPose(), 0.9);
      release();
      land();
    },
    toRoof(onDone) {
      at = null;
      aim();
      go(roofPose(), 1.7, onDone);
    },
    toTable(index, onDone) {
      const first = at === null;
      at = index;
      hover = null;
      release();
      aim();
      go(tablePose(index), first ? 1.9 : 1.5, onDone);
      land();
    },
    dispose,
  };
}

const headFont = () => getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "Georgia, serif";
