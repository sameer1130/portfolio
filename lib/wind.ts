import type { WindReading } from "./weather";

/**
 * One wind field for the whole page. Everything that moves (cloth, letters, ribbons,
 * paper flags) asks this module how hard the air is pushing at a point. The base
 * comes from Mumbai's live reading; the visitor adds gusts by moving and scrolling.
 */
export const wind = {
  /** horizontal direction, -1..1, east is right */
  x: 0.8,
  /** toward the viewer is positive: the page looks north */
  z: 0.6,
  /** 0.35 (still) .. 1 (a gale) */
  strength: 0.5,
  t: 0,
  /** pointer in viewport px, and its smoothed velocity in px/ms */
  px: -9999,
  py: -9999,
  vx: 0,
  vy: 0,
  /** smoothed scroll velocity in px/ms */
  scroll: 0,
};

export function setWind(r: WindReading) {
  const to = ((r.from + 180) * Math.PI) / 180;
  const x = Math.sin(to);
  // A wind blowing straight at the viewer would leave the letters upright, so
  // keep at least some sideways push while preserving its real sign.
  wind.x = Math.sign(x || 1) * Math.max(0.45, Math.abs(x));
  wind.z = -Math.cos(to);
  wind.strength = 0.35 + 0.65 * Math.min(1, (r.speed * 0.6 + r.gust * 0.4) / 45);
}

/** Travelling gusts, 0..1. Units are arbitrary; callers scale their own space. */
export function gust(x: number, y: number, t: number) {
  const a = Math.sin(x * 0.7 - t * 1.7 * Math.sign(wind.x) + Math.sin(y * 0.6 + t * 0.5));
  const b = Math.sin(x * 1.7 - t * 2.9 * Math.sign(wind.x) + y * 1.1);
  return 0.5 + 0.5 * (a * 0.62 + b * 0.38);
}

/** Signed horizontal push at a viewport point, roughly -1.5..1.5. */
export function pushAt(x: number, y: number) {
  const base = wind.x * wind.strength * (0.12 + 0.88 * gust(x * 0.006, y * 0.006, wind.t) ** 2);
  const dx = x - wind.px;
  const dy = y - wind.py;
  const near = Math.exp(-(dx * dx + dy * dy) / 26000);
  return base + near * Math.max(-1.6, Math.min(1.6, wind.vx * 0.9));
}

export const prefersStill = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------------- ticker */

type Tick = (dt: number) => void;
const ticks = new Set<Tick>();
let frame = 0;
let last = 0;
let lastScroll = 0;
let rawX = 0;
let rawY = 0;

function onMove(e: PointerEvent) {
  const now = e.timeStamp;
  const dt = Math.max(8, now - (onMove.at || now - 16));
  if (wind.px > -9000) {
    rawX = (e.clientX - wind.px) / dt;
    rawY = (e.clientY - wind.py) / dt;
  }
  wind.px = e.clientX;
  wind.py = e.clientY;
  onMove.at = now;
}
onMove.at = 0;

function onLeave() {
  wind.px = wind.py = -9999;
}

function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  wind.t += dt;
  const ease = 1 - Math.exp(-dt * 9);
  wind.vx += (rawX - wind.vx) * ease;
  wind.vy += (rawY - wind.vy) * ease;
  rawX *= Math.exp(-dt * 7);
  rawY *= Math.exp(-dt * 7);
  const sv = (window.scrollY - lastScroll) / (dt * 1000);
  lastScroll = window.scrollY;
  // jumping to an anchor is not a gust
  const flick = Math.abs(sv) > 25 ? 0 : Math.max(-4, Math.min(4, sv));
  wind.scroll += (flick - wind.scroll) * ease;
  ticks.forEach((fn) => fn(dt));
  frame = requestAnimationFrame(loop);
}

/** Run `fn` every frame. Under reduced motion it never runs: callers draw one still. */
export function onTick(fn: Tick) {
  if (prefersStill()) return () => {};
  if (!ticks.size) {
    last = performance.now();
    lastScroll = window.scrollY;
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(loop);
  }
  ticks.add(fn);
  return () => {
    ticks.delete(fn);
    if (!ticks.size) {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    }
  };
}

/** Tick only while `el` is near the viewport. */
export function onTickInView(el: Element, fn: Tick, margin = "10%") {
  let off: (() => void) | null = null;
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting && !off) off = onTick(fn);
      else if (!e.isIntersecting && off) {
        off();
        off = null;
      }
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    off?.();
  };
}
