import * as THREE from "three";
import { NAME_ROW, NAME_STACK } from "../letterforms";
import {
  Cloth, adaptiveRatio, disposeScene, hangingLine, isNight, makeRenderer, onSkyChange,
  silkMaterial, silkMesh,
} from "../silk";
import { onTickInView, prefersStill, wind } from "../wind";

const VIEW_H = 10; // world units visible top to bottom
const FOV = 28;

/** White cloth with the name knocked out, minus the bridges that hold the counters. */
function stencil(portrait: boolean, w: number, h: number, name: { x: number; y: number; s: number }) {
  const px = 2048 / w;
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = Math.round(h * px);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  const art = portrait ? NAME_STACK : NAME_ROW;
  g.setTransform(name.s * px, 0, 0, name.s * px, name.x * px, name.y * px);
  g.fillStyle = "#000";
  g.fill(new Path2D(art.d));
  g.fillStyle = "#fff";
  for (const [x, y, bw, bh] of art.bridges) g.fillRect(x, y, bw, bh);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export function mountHero(canvas: HTMLCanvasElement, host: HTMLElement) {
  const maybe = makeRenderer(canvas);
  if (!maybe) {
    host.dataset.nogl = "";
    return () => {};
  }
  const renderer = maybe;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.z = VIEW_H / 2 / Math.tan((FOV * Math.PI) / 360);
  const adapt = adaptiveRatio(renderer, 2);
  const still = prefersStill();
  const force = new THREE.Vector3();

  let scene = new THREE.Scene();
  let cloth: Cloth;
  let mat: THREE.ShaderMaterial;
  let rope: THREE.MeshBasicMaterial[] = [];
  let builtFor = 0;
  let top = 0;

  function paint() {
    mat.uniforms.uNight.value = isNight() ? 1 : 0;
    rope.forEach((m) => m.color.set(isNight() ? "#c9cdf5" : "#1b1036"));
  }

  function build(aspect: number) {
    disposeScene(scene);
    cloth?.dispose();
    mat?.uniforms.uMask.value.dispose();
    scene = new THREE.Scene();

    const portrait = aspect < 0.85;
    const viewW = VIEW_H * aspect;
    const art = portrait ? NAME_STACK : NAME_ROW;
    // as wide as the window allows, unless that would hang below it
    const w = Math.min(viewW * (portrait ? 0.92 : 0.945), portrait ? 8.1 / (art.h / art.w) + 0.4 : 19.5);
    const inset = portrait ? 0.4 : 0.62;
    const s = (w - inset * 2) / art.w;
    const nameH = art.h * s;
    const above = portrait ? 0.45 : 0.72;
    const h = nameH + above + (portrait ? 0.55 : 1.0);
    const pegs = portrait ? 4 : 8;
    const gather = 0.945;
    top = VIEW_H / 2 - (portrait ? 0.85 : 0.98);
    const line = (x: number) => top - 0.42 * (1 - (x / (viewW * 0.62)) ** 2);

    cloth = new Cloth(portrait ? 30 : 60, portrait ? 34 : 24, w, h, pegs, (u) => line((u - 0.5) * w * gather), gather);
    cloth.memory = portrait ? 16 : 9;
    mat = silkMaterial(cloth, "#e0106f", "#ff9d1c");
    mat.uniforms.uMask.value = stencil(portrait, w, h, { x: inset, y: above, s });
    mat.uniforms.uHasMask.value = 1;
    scene.add(silkMesh(cloth, mat, portrait ? 150 : 300));

    const pegX = Array.from({ length: pegs }, (_, i) => (i / (pegs - 1) - 0.5) * w * gather);
    const prop = hangingLine(line, -viewW * 0.62, viewW * 0.62, pegX, portrait ? 0.22 : 0.26);
    rope = prop.materials;
    scene.add(prop.group);
    paint();

    // let it fall into its drape before anyone sees it
    for (let i = 0; i < (still ? 260 : 70); i++) {
      wind.t += 1 / 60;
      step(undefined);
    }
  }

  function step(jet?: Parameters<Cloth["step"]>[2]) {
    const k = wind.strength;
    force.set(wind.x * 13 * k, 1.5 * k + wind.scroll * 1.2, wind.z * 15 * k + Math.sin(wind.t * 0.6) * 5 * k);
    cloth.step(force, Math.abs(wind.scroll) * 3, jet);
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (Math.abs(aspect - builtFor) > 0.02) {
      builtFor = aspect;
      build(aspect);
    }
    renderer.render(scene, camera);
  }

  /* pointer */
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const at = new THREE.Vector3();
  const ndc = new THREE.Vector2();
  function project(cx: number, cy: number) {
    const b = canvas.getBoundingClientRect();
    ndc.set(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2);
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(plane, at);
  }
  const down = (e: PointerEvent) => {
    if (e.pointerType === "touch" || e.button || (e.target as Element).closest("a,button,p,h1")) return;
    if (project(e.clientX, e.clientY) && cloth.grab(at)) {
      host.dataset.grabbing = "";
      e.preventDefault();
    }
  };
  const move = (e: PointerEvent) => {
    if ("grabbing" in host.dataset && project(e.clientX, e.clientY)) cloth.drag(at);
  };
  const up = () => {
    cloth.release();
    delete host.dataset.grabbing;
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const offSky = onSkyChange(() => {
    paint();
    renderer.render(scene, camera);
  });
  const cleanup = () => {
    ro.disconnect();
    offSky();
    disposeScene(scene);
    cloth?.dispose();
    renderer.dispose();
  };
  if (still) return cleanup;

  host.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);

  let owed = 0;
  const offTick = onTickInView(host, (dt) => {
    if (!cloth) return;
    adapt(dt);
    owed = Math.min(owed + dt, 3 / 60);
    const hit = wind.px > -9000 && project(wind.px, wind.py);
    const jet = hit
      ? { x: at.x, y: at.y, vx: clamp(wind.vx * 34, 90), vy: clamp(-wind.vy * 34, 90) }
      : undefined;
    while (owed >= 1 / 60) {
      step(jet);
      owed -= 1 / 60;
    }
    renderer.render(scene, camera);
  });

  return () => {
    offTick();
    host.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    cleanup();
  };
}

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
