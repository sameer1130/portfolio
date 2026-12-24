import * as THREE from "three";
import { gust, wind } from "./wind";

/* ------------------------------------------------------------------ physics */

/**
 * A verlet cloth hung from pegs along its top edge. The simulated grid is coarse;
 * the vertex shader fits a bicubic B-spline through it, which is what makes a few
 * hundred points read as silk.
 */
export class Cloth {
  readonly pos: Float32Array;
  private prev: Float32Array;
  private inv: Float32Array;
  private pairs: Uint16Array;
  private rest: Float32Array;
  readonly texture: THREE.DataTexture;
  private grabbed = -1;
  private grabAt = new THREE.Vector3();
  private seed = Math.random() * 40;
  private home: Float32Array;
  /** how strongly the cloth wants its own spread back; keeps the hero name readable */
  memory = 0;

  constructor(
    readonly cols: number,
    readonly rows: number,
    readonly w: number,
    readonly h: number,
    /** how many pegs hold the top edge */
    pegs: number,
    /** y of the line at u in 0..1 */
    line: (u: number) => number,
    /** <1 bunches the cloth between pegs so it drapes in folds */
    gather = 0.95,
  ) {
    const n = cols * rows;
    this.pos = new Float32Array(n * 4);
    this.inv = new Float32Array(n).fill(1);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const u = i / (cols - 1);
        const k = (j * cols + i) * 4;
        this.pos[k] = (u - 0.5) * w * gather;
        this.pos[k + 1] = line(u) - (j / (rows - 1)) * h;
        this.pos[k + 2] = Math.sin(u * pegs * 6.283) * 0.05 * w * 0.12;
        this.pos[k + 3] = 1;
      }
    for (let p = 0; p < pegs; p++) {
      const i = Math.round((p / (pegs - 1)) * (cols - 1));
      this.inv[i] = 0;
      this.pos[i * 4 + 2] = 0;
    }
    this.prev = this.pos.slice();
    this.home = this.pos.slice();

    const pairs: number[] = [];
    const rest: number[] = [];
    const dx = w / (cols - 1);
    const dy = h / (rows - 1);
    const link = (i: number, j: number, a: number, b: number) => {
      if (i + a < 0 || i + a >= cols || j + b >= rows) return;
      pairs.push(j * cols + i, (j + b) * cols + i + a);
      rest.push(Math.hypot(a * dx, b * dy));
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        link(i, j, 1, 0);
        link(i, j, 0, 1);
        link(i, j, 1, 1);
        link(i, j, -1, 1);
        link(i, j, 2, 0);
        link(i, j, 0, 2);
      }
    this.pairs = new Uint16Array(pairs);
    this.rest = new Float32Array(rest);
    this.texture = new THREE.DataTexture(this.pos, cols, rows, THREE.RGBAFormat, THREE.FloatType);
    this.texture.needsUpdate = true;
  }

  /**
   * @param force  base wind acceleration
   * @param lift   extra updraught, used to throw a sheet open
   * @param jet    pointer gust in cloth space: position and velocity
   */
  step(force: THREE.Vector3, lift: number, jet?: { x: number; y: number; vx: number; vy: number }) {
    const { cols, rows, pos, prev, inv } = this;
    const DT2 = 1 / 3600;
    const t = wind.t + this.seed;

    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const p = j * cols + i;
        if (!inv[p]) continue;
        const k = p * 4;
        // surface normal from the four neighbours
        const l = (j * cols + Math.max(0, i - 1)) * 4;
        const r = (j * cols + Math.min(cols - 1, i + 1)) * 4;
        const u = (Math.max(0, j - 1) * cols + i) * 4;
        const d = (Math.min(rows - 1, j + 1) * cols + i) * 4;
        const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2];
        const bx = pos[u] - pos[d], by = pos[u + 1] - pos[d + 1], bz = pos[u + 2] - pos[d + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const m = 1 / (Math.hypot(nx, ny, nz) || 1);
        nx *= m; ny *= m; nz *= m;

        const x = pos[k], y = pos[k + 1];
        const g = gust(x * 0.9, y * 0.9, t);
        let wx = force.x * (0.35 + g);
        let wy = force.y + lift * (j / rows);
        let wz = force.z * (g * 2 - 0.75) + lift * 0.9;
        if (jet) {
          const jx = x - jet.x, jy = y - jet.y;
          const near = Math.exp(-(jx * jx + jy * jy) / 1.6);
          wx += near * jet.vx;
          wy += near * jet.vy;
          wz -= near * (Math.abs(jet.vx) + Math.abs(jet.vy)) * 0.9;
        }
        const push = nx * wx + ny * wy + nz * wz;
        const vx = (x - prev[k]) * 0.984;
        const vy = (y - prev[k + 1]) * 0.984;
        const vz = (pos[k + 2] - prev[k + 2]) * 0.984;
        prev[k] = x; prev[k + 1] = y; prev[k + 2] = pos[k + 2];
        const back = (this.home[k] - x) * this.memory;
        pos[k] += vx + (nx * push + wx * 0.12 + back) * DT2;
        const drop = (this.home[k + 1] - y) * this.memory * 0.4;
        pos[k + 1] += vy + (ny * push + wy * 0.12 - 7 + drop) * DT2;
        pos[k + 2] += vz + (nz * push + wz * 0.12) * DT2;
      }

    if (this.grabbed >= 0) {
      const k = this.grabbed * 4;
      pos[k] += (this.grabAt.x - pos[k]) * 0.35;
      pos[k + 1] += (this.grabAt.y - pos[k + 1]) * 0.35;
      pos[k + 2] += (this.grabAt.z - pos[k + 2]) * 0.35;
    }

    const { pairs, rest } = this;
    for (let it = 0; it < 7; it++)
      for (let c = 0; c < rest.length; c++) {
        const a = pairs[c * 2], b = pairs[c * 2 + 1];
        const s = inv[a] + inv[b];
        if (!s) continue;
        const ka = a * 4, kb = b * 4;
        const dx = pos[kb] - pos[ka], dy = pos[kb + 1] - pos[ka + 1], dz = pos[kb + 2] - pos[ka + 2];
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5;
        const f = ((len - rest[c]) / len / s) * 0.9;
        pos[ka] += dx * f * inv[a]; pos[ka + 1] += dy * f * inv[a]; pos[ka + 2] += dz * f * inv[a];
        pos[kb] -= dx * f * inv[b]; pos[kb + 1] -= dy * f * inv[b]; pos[kb + 2] -= dz * f * inv[b];
      }
    this.texture.needsUpdate = true;
  }

  /** Back to hanging straight, at rest. */
  reset() {
    this.pos.set(this.home);
    this.prev.set(this.home);
    this.texture.needsUpdate = true;
  }

  grab(at: THREE.Vector3) {
    let best = 1.4;
    for (let p = this.cols; p < this.cols * this.rows; p++) {
      const d = Math.hypot(this.pos[p * 4] - at.x, this.pos[p * 4 + 1] - at.y);
      if (d < best) {
        best = d;
        this.grabbed = p;
      }
    }
    this.drag(at);
    return this.grabbed >= 0;
  }
  drag(at: THREE.Vector3) {
    this.grabAt.copy(at).setZ(0.9);
  }
  release() {
    this.grabbed = -1;
  }

  dispose() {
    this.texture.dispose();
  }
}

/* ----------------------------------------------------------------- material */

const vertex = /* glsl */ `
  precision highp sampler2D;
  uniform sampler2D uPos;
  uniform vec2 uGrid;
  varying vec3 vWorld;
  varying vec3 vTu;
  varying vec3 vTv;
  varying vec2 vUv;

  vec4 basis(float t) {
    float s = 1.0 - t;
    return vec4(s*s*s, 3.0*t*t*t - 6.0*t*t + 4.0, 3.0*s*s*s - 6.0*s*s + 4.0, t*t*t) / 6.0;
  }
  vec4 slope(float t) {
    float s = 1.0 - t;
    return vec4(-0.5*s*s, 1.5*t*t - 2.0*t, -1.5*s*s + 2.0*s, 0.5*t*t);
  }

  void main() {
    vUv = uv;
    vec2 g = vec2(uv.x, 1.0 - uv.y) * (uGrid - 1.0);
    vec2 cell = min(floor(g), uGrid - 2.0);
    vec2 f = g - cell;
    vec4 bx = basis(f.x), by = basis(f.y), sx = slope(f.x), sy = slope(f.y);
    vec3 p = vec3(0.0), tu = vec3(0.0), tv = vec3(0.0);
    for (int j = 0; j < 4; j++)
      for (int i = 0; i < 4; i++) {
        ivec2 c = ivec2(clamp(cell + vec2(float(i - 1), float(j - 1)), vec2(0.0), uGrid - 1.0));
        vec3 q = texelFetch(uPos, c, 0).xyz;
        p += q * bx[i] * by[j];
        tu += q * sx[i] * by[j];
        tv += q * bx[i] * sy[j];
      }
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vTu = mat3(modelMatrix) * tu;
    vTv = mat3(modelMatrix) * -tv;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uWarp;
  uniform vec3 uWeft;
  uniform vec3 uSky;
  uniform sampler2D uPrint;
  uniform sampler2D uMask;
  uniform float uHasPrint;
  uniform float uHasMask;
  uniform float uNight;
  uniform float uHaze;
  uniform float uClear;
  uniform vec2 uSize;
  varying vec3 vWorld;
  varying vec3 vTu;
  varying vec3 vTv;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec2 cm = vUv * uSize;
    float alpha = 1.0, rim = 0.0;
    if (uHasMask > 0.5) {
      float m = texture2D(uMask, vUv).r;
      float fw = max(fwidth(m), 0.001);
      alpha = clamp((m - 0.5) / fw + 0.5, 0.0, 1.0);
      if (alpha < 0.01) discard;
      // a blurred mip tells us how close we are to a cut edge: that is the hem
      rim = 1.0 - smoothstep(0.55, 0.98, textureLod(uMask, vUv, 3.0).r);
    }

    vec3 V = normalize(cameraPosition - vWorld);
    vec3 tu = normalize(vTu), tv = normalize(vTv);
    // fine creases the simulation is too coarse to carry
    float w1 = noise(cm * vec2(5.0, 1.3)) - 0.5, w2 = noise(cm * vec2(1.7, 4.0) + 9.0) - 0.5;
    // soft folds falling from the pegs, finer than the grid but broader than a crease
    vec2 fp = cm * vec2(1.9, 0.42) + vec2(noise(cm * 0.7) * 1.4, 0.0);
    float fold = noise(fp + vec2(0.18, 0.0)) - noise(fp - vec2(0.18, 0.0));
    tu = normalize(tu + normalize(cross(tu, tv)) * fold * 0.62);
    vec3 N = normalize(cross(tu, tv));
    N = normalize(N + tu * w1 * 0.13 + tv * w2 * 0.09);
    if (dot(N, V) < 0.0) N = -N;

    // Shot silk: warp and weft are different colours, and which one you see
    // depends on how the threads tilt toward you.
    float tilt = dot(tu, V) * 1.35 + dot(tv, V) * 0.55 + w1 * 0.12;
    vec3 base = mix(uWarp, uWeft, smoothstep(-0.62, 0.72, tilt));

    // a woven border, the way a sari is finished
    vec2 e = min(cm, uSize - cm);
    float edge = min(e.x, e.y);
    float aa = fwidth(edge) + 0.002;
    float band = smoothstep(0.10 - aa, 0.10 + aa, edge) - smoothstep(0.26 - aa, 0.26 + aa, edge);
    float thin = smoothstep(0.32 - aa, 0.32 + aa, edge) - smoothstep(0.345 - aa, 0.345 + aa, edge);
    base = mix(base, mix(uWeft, vec3(1.0), 0.18), max(band, thin) * 0.85);

    if (uHasPrint > 0.5) {
      vec4 ink = texture2D(uPrint, vUv);
      base = mix(base, ink.rgb, ink.a);
    }

    vec3 L = normalize(vec3(-0.45, 0.75, 0.62));
    float wrap = 0.5 + 0.5 * dot(N, L);
    vec3 col = base * (0.20 + 1.04 * wrap * wrap);
    col += base * 0.34 * pow(1.0 - abs(dot(N, V)), 1.6);

    // thread highlights run across each set of threads, not around a point
    vec3 H = normalize(L + V);
    float hu = dot(tu, H), hv = dot(tv, H), face = pow(max(dot(N, H), 0.0), 7.0);
    float sheen = pow(max(1.0 - hu * hu, 0.0), 26.0) * 0.30 + pow(max(1.0 - hv * hv, 0.0), 60.0) * 0.22;
    col += mix(base, vec3(1.0), 0.45) * sheen * face;

    float px = fwidth(cm.x);
    float weave = sin(cm.x * 420.0) * sin(cm.y * 420.0);
    col *= 1.0 + weave * 0.07 * (1.0 - smoothstep(0.002, 0.007, px));
    col *= 1.0 - rim * 0.16;

    col *= mix(1.0, 0.86, uNight);
    float haze = 1.0 - exp(-max(0.0, distance(cameraPosition, vWorld) - uClear) * uHaze);
    col = mix(col, uSky, haze);

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
blank.needsUpdate = true;

export function silkMaterial(cloth: Cloth, warp: string, weft: string) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uPos: { value: cloth.texture },
      uGrid: { value: new THREE.Vector2(cloth.cols, cloth.rows) },
      uSize: { value: new THREE.Vector2(cloth.w, cloth.h) },
      uWarp: { value: new THREE.Color(warp) },
      uWeft: { value: new THREE.Color(weft) },
      uSky: { value: new THREE.Color("#cfe0ee") },
      uPrint: { value: blank },
      uMask: { value: blank },
      uHasPrint: { value: 0 },
      uHasMask: { value: 0 },
      uNight: { value: 0 },
      uHaze: { value: 0 },
      /** distance at which haze begins */
      uClear: { value: 12 },
    },
  });
}

export function silkMesh(cloth: Cloth, material: THREE.Material, detail: number) {
  const geo = new THREE.PlaneGeometry(1, 1, detail, Math.round((detail * cloth.h) / cloth.w));
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false; // positions live in a texture, so bounds are meaningless
  return mesh;
}

/* -------------------------------------------------------------------- props */

/** The line a cloth hangs from, plus a peg at every pin. */
export function hangingLine(
  line: (x: number) => number,
  from: number,
  to: number,
  pegs: number[],
  peg = 0.16,
) {
  const group = new THREE.Group();
  const pts = Array.from({ length: 40 }, (_, i) => {
    const x = from + ((to - from) * i) / 39;
    return new THREE.Vector3(x, line(x), 0);
  });
  const rope = new THREE.MeshBasicMaterial({ color: "#1b1036" });
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, peg * 0.11, 6),
      rope,
    ),
  );
  const wood = new THREE.MeshBasicMaterial({ color: "#1b1036" });
  const geo = new THREE.BoxGeometry(peg * 0.34, peg * 1.7, peg * 0.5);
  for (const x of pegs) {
    const m = new THREE.Mesh(geo, wood);
    m.position.set(x, line(x) - peg * 0.25, 0.02);
    group.add(m);
  }
  return { group, materials: [rope, wood] };
}

export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    }
  });
}

/* -------------------------------------------------------------------- stage */

export function makeRenderer(canvas: HTMLCanvasElement) {
  try {
    const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    r.setClearColor(0, 0);
    return r;
  } catch {
    return null; // no WebGL: the CSS fallback behind the canvas stays visible
  }
}

/** Steps the resolution down if a device can't keep up. Never steps back up. */
export function adaptiveRatio(r: THREE.WebGLRenderer, max: number) {
  let ratio = Math.min(window.devicePixelRatio || 1, max);
  let slow = 0;
  let seen = 0;
  r.setPixelRatio(ratio);
  return (dt: number) => {
    if (++seen < 40 || ratio <= 0.8) return;
    slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24) {
      ratio = Math.max(0.8, ratio * 0.75);
      r.setPixelRatio(ratio);
      slow = 0;
      seen = 0;
    }
  };
}

export const skyColour = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--sky").trim() || "#cfe0ee";
export const isNight = () => document.documentElement.dataset.sky === "night";

export function onSkyChange(fn: () => void) {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributeFilter: ["data-sky"] });
  return () => mo.disconnect();
}
