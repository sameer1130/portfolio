"use client";

import { useEffect, useRef } from "react";
import Hem from "./Hem";
import WindText from "./WindText";
import { beaufort, education, experience } from "@/lib/data";
import { gust, onTickInView, prefersStill, wind } from "@/lib/wind";

const POINTS = 34;

/** The same length of silk on every row. Only the wind it hangs in changes. */
function Streamer({ force }: { force: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const g = el.getContext("2d")!;
    const seed = force * 3.7;
    let w = 0;
    let h = 0;
    let seg = 10;
    const p = Array.from({ length: POINTS }, () => ({ x: 0, y: 0, px: 0, py: 0 }));

    const step = () => {
      const dir = 1; // always streams into the row, toward the text
      const pull = force ** 3 * 0.0034 + force * 0.02;
      const root = p[0];
      root.x = root.px = 12;
      root.y = root.py = 16;
      for (let i = 1; i < POINTS; i++) {
        const q = p[i];
        const t = wind.t * (0.7 + force * 0.22) + seed;
        const a = gust(i * 0.21, seed, t);
        const flap = Math.sin(i * 0.36 - t * 4.2) * force * 0.055 * (i / POINTS);
        const vx = (q.x - q.px) * 0.965;
        const vy = (q.y - q.py) * 0.965;
        q.px = q.x;
        q.py = q.y;
        q.x += vx + dir * pull * (0.55 + a * 0.9);
        q.y += vy + 0.24 + flap - pull * 0.12 * a;
      }
      for (let n = 0; n < 22; n++)
        for (let i = 1; i < POINTS; i++) {
          const a = p[i - 1];
          const b = p[i];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.01;
          const f = (d - seg) / d;
          const k = i === 1 ? 0 : 0.5;
          a.x += dx * f * k;
          a.y += dy * f * k;
          b.x -= dx * f * (1 - k);
          b.y -= dy * f * (1 - k);
        }
    };

    const paint = () => {
      g.clearRect(0, 0, w, h);
      const half = Math.max(12, w * 0.062);
      const edge = p.map((q, i) => {
        const a = p[Math.max(0, i - 1)];
        const b = p[Math.min(POINTS - 1, i + 1)];
        const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const twist = Math.cos(i * 0.27 - wind.t * (0.5 + force * 0.24) + seed) * 0.62 + 0.5;
        return { x: q.x, y: q.y, nx: (-(b.y - a.y) / d) * half * twist, ny: ((b.x - a.x) / d) * half * twist, twist };
      });
      for (let i = 1; i < POINTS; i++) {
        const a = edge[i - 1];
        const b = edge[i];
        const front = (a.twist + b.twist) / 2 > 0;
        const lit = Math.min(1, Math.abs(a.twist + b.twist) / 1.8);
        g.fillStyle = front
          ? `color-mix(in oklab, #ff9d1c ${Math.round((1 - lit) * 78)}%, #e8177a)`
          : `color-mix(in oklab, #ffc85a ${Math.round(lit * 90)}%, #ff9d1c)`;
        g.beginPath();
        g.moveTo(a.x + a.nx, a.y + a.ny);
        g.lineTo(b.x + b.nx, b.y + b.ny);
        g.lineTo(b.x - b.nx, b.y - b.ny);
        g.lineTo(a.x - a.nx, a.y - a.ny);
        g.fill();
        g.strokeStyle = g.fillStyle;
        g.lineWidth = 0.8;
        g.stroke();
      }
      g.strokeStyle = "#e9e6ff";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(6, 2);
      g.lineTo(6, h);
      g.stroke();
    };

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      seg = (Math.min(w * 0.9, h * 0.92) - 12) / (POINTS - 1);
      p.forEach((q, i) => {
        q.x = q.px = 12 + i * seg * 0.5;
        q.y = q.py = 16 + i * seg * 0.8;
      });
      for (let i = 0; i < 200; i++) step();
      paint();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const off = prefersStill()
      ? () => {}
      : onTickInView(el, (dt) => {
          for (let n = Math.min(2, Math.max(1, Math.round(dt * 60))); n > 0; n--) step();
          paint();
        });
    return () => {
      ro.disconnect();
      off();
    };
  }, [force]);

  return <canvas ref={ref} aria-hidden />;
}

const year = (period: string) => Number(period.match(/\d{4}/)?.[0] ?? 0);
const rows = [
  ...experience.map((e) => ({ force: e.force, title: e.role, at: e.company, period: e.period, place: e.location, bullets: e.bullets })),
  ...education.map((e) => ({ force: e.force, title: e.degree, at: e.school, period: e.period, place: e.location, bullets: [] as string[] })),
].sort((a, b) => year(b.period) - year(a.period));

export default function Record() {
  return (
    <section id="record" className="record" data-ground="night">
      <div className="record-head">
        <WindText as="h2" text="The record, on the Beaufort scale" />
        <p>
          Sailors grade wind by what they can see it doing. I have graded my own career the same
          way, newest first.
        </p>
      </div>
      <ol>
        {rows.map((r) => (
          <li key={r.title + r.period}>
            <Streamer force={r.force} />
            <div className="force">
              <p className="force-n"><span className="sr-only">Force </span>{r.force}</p>
              <p><strong>{beaufort[r.force].name}</strong>{beaufort[r.force].seen}</p>
            </div>
            <div className="job">
              <h3>{r.title}</h3>
              <p className="job-at">{r.at}<br />{r.period}, {r.place}</p>
              {r.bullets.length > 0 && <ul>{r.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol>
      <Hem colour="var(--dusk)" />
    </section>
  );
}
