"use client";

import { useEffect, useRef } from "react";
import Hem from "./Hem";
import WindText from "./WindText";
import { bio, effects } from "@/lib/data";
import { DEVANAGARI } from "@/lib/letterforms";
import { onTickInView, prefersStill, pushAt, wind } from "@/lib/wind";

const BLADES = 100;
const OVER = 120;

/** A hundred blades is "before". The ones the work removed tear loose and blow away. */
function Field({ cut }: { cut: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const g = el.getContext("2d")!;
    const still = prefersStill();
    const ink = getComputedStyle(el).color;
    let w = 0;
    let h = 0;
    let started = still ? 99 : 0;
    let seen = false;
    const jitter = Array.from({ length: BLADES }, (_, i) => Math.sin(i * 127.1) * 0.5 + 0.5);

    const draw = (dt: number) => {
      if (seen) started += dt;
      const box = el.getBoundingClientRect();
      g.clearRect(0, 0, w, h);
      g.strokeStyle = ink;
      g.lineCap = "round";
      // the canvas overhangs its column so loose blades can leave it
      const pad = OVER;
      const step = (w - pad * 2) / (BLADES - 1);
      const base = h - 6;
      const tall = (h - OVER) * 0.66;
      const right = wind.x > 0;
      g.lineWidth = Math.max(1.6, Math.min(4.5, step * 0.44));
      for (let i = 0; i < BLADES; i++) {
        const x = pad + i * step;
        // the downwind end goes first, so what is left still reads as a proportion
        const rank = right ? BLADES - 1 - i : i;
        const gone = rank < cut;
        const t = gone ? started - 0.5 - rank * 0.028 - jitter[i] * 0.25 : -1;
        const len = tall * (0.82 + jitter[i] * 0.36);
        const push = still ? wind.x * 0.25 : pushAt(box.left + x, box.top + base - len);
        if (t <= 0) {
          const bend = Math.max(-1.3, Math.min(1.3, push * 1.05 + (jitter[i] - 0.5) * 0.16));
          g.globalAlpha = 1;
          g.beginPath();
          g.moveTo(x, base);
          g.quadraticCurveTo(x, base - len * 0.6, x + Math.sin(bend) * len, base - Math.cos(bend) * len);
          g.stroke();
          continue;
        }
        g.globalAlpha = 0.45;
        g.beginPath();
        g.moveTo(x, base);
        g.lineTo(x, base - 3);
        g.stroke();
        if (t < 2.4) {
          const s = Math.sign(wind.x);
          g.save();
          g.globalAlpha = Math.max(0, 1 - t / 2.2);
          g.translate(x + s * t * t * (90 + jitter[i] * 130), base - len * 0.5 - t * (40 + jitter[i] * 46) + t * t * 9);
          g.rotate(s * t * (1.5 + jitter[i] * 2.4));
          g.beginPath();
          g.moveTo(0, len * 0.5);
          g.quadraticCurveTo(len * 0.12, 0, 0, -len * 0.5);
          g.stroke();
          g.restore();
        }
      }
      g.globalAlpha = 1;
    };

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    // watch the list item: the canvas itself is wider than a phone, so never fully in view
    const io = new IntersectionObserver(([e]) => (seen ||= e.isIntersecting), { threshold: 0.85 });
    io.observe(el.parentElement!);
    const off = onTickInView(el, draw);
    return () => {
      ro.disconnect();
      io.disconnect();
      off();
    };
  }, [cut]);

  return <canvas ref={ref} aria-hidden />;
}

/** Devanagari letters hang from a line. So these do, and swing from it. */
function Hanging() {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    let a = 0;
    let v = 0;
    return onTickInView(svg.current!, (dt) => {
      const b = svg.current!.getBoundingClientRect();
      const k = Math.min(1, dt * 60);
      const x = wind.px > -9000 ? wind.px : b.left + b.width / 2;
      const target = pushAt(x, b.top + b.height * 0.7) * 15;
      v = (v + (target - a) * 0.03 * k) * (1 - 0.045 * k);
      a += v * k;
      path.current!.style.transform = `skewX(${a.toFixed(2)}deg)`;
    });
  }, []);
  return (
    <svg ref={svg} className="hanging" viewBox={DEVANAGARI.viewBox} role="img" aria-label="Sameer, written in Devanagari">
      <path ref={path} d={DEVANAGARI.d} />
    </svg>
  );
}

export default function Effects() {
  return (
    <section id="about" className="effects" data-ground="marigold">
      <Hanging />
      <div className="meaning">
        <WindText as="h2" text="Wind is only ever measured by what it does to other things." />
        <div>{bio.map((p) => <p key={p}>{p}</p>)}</div>
      </div>
      <p className="effects-key">
        So here is mine. Each field starts as a hundred blades. The ones that blow away are the
        share the work removed.
      </p>
      <ul className="fields">
        {effects.map((e) => (
          <li key={e.what}>
            <p className="field-cut">{e.cut}%<span className="sr-only"> less</span></p>
            <p className="field-what">
              <strong>off {e.what}</strong>
              {e.where}
            </p>
            <Field cut={e.cut} />
          </li>
        ))}
      </ul>
      <Hem colour="var(--marigold)" />
    </section>
  );
}
