import * as THREE from "three";
import {
  Cloth, adaptiveRatio, disposeScene, hangingLine, isNight, makeRenderer, onSkyChange,
  silkMaterial, silkMesh, skyColour,
} from "../silk";
import { onTickInView, prefersStill, wind } from "../wind";
import { drawBlock, drawShot, printCanvas, type PrintKind } from "./prints";

export type WalkItem = { silk: readonly [string, string]; print: PrintKind; image?: string };

const FOV = 35;
const TAN = Math.tan((FOV * Math.PI) / 360);
/** Horizon height as a fraction from the top: high, so distant sheets clear the captions. */
const HORIZON = 0.36;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Lingers at whole numbers, hurries between them. */
const dwell = (q: number) => {
  const i = Math.floor(q);
  const f = q - i;
  const e = f * f * f * (f * (f * 6 - 15) + 10);
  return i + e * 0.86 + f * 0.14;
};

type Sheet = {
  cloth: Cloth; mat: THREE.ShaderMaterial; group: THREE.Group;
  rope: THREE.MeshBasicMaterial[]; z: number; side: number; printed: boolean;
};

/**
 * Sheets hung one behind another. Scrolling walks the camera down the row; as you
 * reach a sheet the wind throws it up and over you, and the next is waiting behind.
 */
export function mountWalk(
  canvas: HTMLCanvasElement,
  track: HTMLElement,
  items: WalkItem[],
  /** called with how present each caption should be, 0..1 */
  onPresence: (i: number, v: number) => void,
) {
  const maybe = makeRenderer(canvas);
  if (!maybe) {
    track.dataset.nogl = "";
    items.forEach((_, i) => onPresence(i, 1));
    return () => {};
  }
  const renderer = maybe;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 90);
  const adapt = adaptiveRatio(renderer, 1.75);
  const still = prefersStill();
  const force = new THREE.Vector3();
  const local = { x: 0, y: 0, vx: 0, vy: 0 };

  let scene = new THREE.Scene();
  let sheets: Sheet[] = [];
  let portrait: boolean | null = null;
  let D = 13;
  let gap = 12;
  let viewW = 13;
  let q = 0;
  let disposed = false;

  function paint() {
    const night = isNight();
    const sky = skyColour();
    for (const s of sheets) {
      s.mat.uniforms.uSky.value.set(sky);
      s.mat.uniforms.uNight.value = night ? 1 : 0;
      s.rope.forEach((m) => m.color.set(night ? "#8d90c8" : "#1b1036"));
    }
  }

  function clear() {
    sheets.forEach((s) => {
      s.cloth.dispose();
      if (s.printed) s.mat.uniforms.uPrint.value.dispose();
    });
    disposeScene(scene);
  }

  function build(isPortrait: boolean) {
    clear();
    scene = new THREE.Scene();
    const w = isPortrait ? 5 : 8;
    const h = isPortrait ? 3.9 : 5.3;
    const pegs = isPortrait ? 4 : 5;
    sheets = items.map((item, i) => {
      const line = (x: number) => -0.22 * (1 - (x / 12) ** 2);
      const cloth = new Cloth(26, 18, w, h, pegs, (u) => line((u - 0.5) * w * 0.96), 0.96);
      const mat = silkMaterial(cloth, item.silk[0], item.silk[1]);
      mat.uniforms.uHaze.value = 0.05;
      const group = new THREE.Group();
      group.add(silkMesh(cloth, mat, 110));
      const pegX = Array.from({ length: pegs }, (_, k) => (k / (pegs - 1) - 0.5) * w * 0.96);
      const prop = hangingLine(line, -16, 16, pegX, 0.24);
      group.add(prop.group);
      scene.add(group);
      for (let k = 0; k < (still ? 200 : 50); k++) {
        force.set(wind.x * 5, 0, wind.z * 4);
        cloth.step(force, 0);
      }
      return { cloth, mat, group, rope: prop.materials, z: 0, side: i % 2 ? -1 : 1, printed: false };
    });
    paint();
  }

  function print(i: number) {
    const s = sheets[i];
    if (!s || s.printed) return;
    s.printed = true;
    const { print: kind, image } = items[i];
    const { c, g, u } = printCanvas(s.cloth.w, s.cloth.h);
    const apply = () => {
      if (disposed || sheets[i] !== s) return;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      s.mat.uniforms.uPrint.value = t;
      s.mat.uniforms.uHasPrint.value = 1;
      if (still) draw(0);
    };
    if (kind !== "shot" || !image) {
      drawBlock(g, u, s.cloth.w, s.cloth.h, kind === "shot" ? "relay" : kind);
      apply();
      return;
    }
    const img = new Image();
    img.onload = () => {
      drawShot(g, u, s.cloth.w, s.cloth.h, img);
      apply();
    };
    img.src = `/_next/image?url=${encodeURIComponent(image)}&w=1200&q=75`;
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    camera.aspect = aspect;
    camera.setViewOffset(width, height, 0, height * (0.5 - HORIZON), width, height);
    renderer.setSize(width, height, false);
    const p = aspect < 0.95;
    if (p !== portrait) {
      portrait = p;
      build(p);
    }
    const { w, h } = sheets[0].cloth;
    viewW = Math.max(w / (p ? 0.93 : 0.6), h * (p ? 2.35 : 1.42) * aspect);
    D = viewW / aspect / 2 / TAN;
    gap = D * 1.06;
    const viewH = viewW / aspect;
    sheets.forEach((s, i) => {
      s.mat.uniforms.uClear.value = D + 1.5;
      s.z = -gap * i;
      const x = p ? s.side * 0.12 : s.side * (viewW / 2 - w / 2 - viewW * 0.035);
      s.group.position.set(x, viewH * (HORIZON - (p ? 0.15 : 0.095)), s.z);
    });
    measure();
    draw(0);
  }

  function measure() {
    const b = track.getBoundingClientRect();
    const each = b.height / items.length;
    q = Math.max(-0.7, Math.min(items.length - 0.35, (innerHeight / 2 - b.top) / each - 0.5));
    if (still) q = Math.max(0, Math.min(items.length - 1, Math.round(q)));
  }

  function draw(dt: number) {
    const e = dwell(q);
    const z = D - gap * e;
    const i = Math.max(0, Math.min(items.length - 1, Math.floor(e)));
    const f = Math.max(0, e - i);
    // lean toward the sheet we are about to walk through
    const lean = Math.sin(Math.min(1, f) * Math.PI) * 0.55;
    camera.position.set(sheets[i].group.position.x * lean, 0, z);

    const near = Math.round(q);
    sheets.forEach((s, k) => {
      const d = z - s.z;
      const seen = d > (still ? D * 0.5 : -0.3) && d < gap * 3.4;
      // it may have been left mid-throw; bring it back hanging properly
      if (seen && !s.group.visible && !still) s.cloth.reset();
      s.group.visible = seen;
      onPresence(k, 1 - smooth(0.14, 0.27, Math.abs(q - k)));
      if (k <= near + 2 && k >= near - 1) print(k);
      if (!s.group.visible || !dt) return;
      const lift = smooth(D * 0.9, D * 0.42, d) * 85;
      const g = wind.strength;
      force.set(wind.x * 11 * g, wind.scroll * 0.6, wind.z * 9 * g);
      let jet: typeof local | undefined;
      if (k === near && wind.px > -9000) {
        const b = canvas.getBoundingClientRect();
        const half = d * TAN;
        local.x = (((wind.px - b.left) / b.width) * 2 - 1) * half * camera.aspect + camera.position.x - s.group.position.x;
        local.y = (HORIZON - (wind.py - b.top) / b.height) * 2 * half - s.group.position.y;
        local.vx = Math.max(-70, Math.min(70, wind.vx * 28));
        local.vy = Math.max(-70, Math.min(70, -wind.vy * 28));
        jet = local;
      }
      for (let n = 0; n < Math.min(2, Math.round(dt * 60)); n++) s.cloth.step(force, lift, jet);
    });
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const offSky = onSkyChange(() => {
    paint();
    draw(0);
  });
  const onScroll = () => {
    measure();
    draw(0);
  };
  let offTick: (() => void) | undefined;
  if (still) addEventListener("scroll", onScroll, { passive: true });
  else
    offTick = onTickInView(track, (dt) => {
      if (!sheets.length) return;
      adapt(dt);
      measure();
      draw(dt);
    });

  return () => {
    disposed = true;
    ro.disconnect();
    offSky();
    offTick?.();
    removeEventListener("scroll", onScroll);
    clear();
    renderer.dispose();
  };
}
