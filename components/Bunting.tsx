"use client";

import { useEffect, useRef } from "react";
import WindText from "./WindText";
import { services, stack } from "@/lib/data";
import { onTickInView, pushAt } from "@/lib/wind";

export default function Bunting() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const flags = [...root.querySelectorAll<HTMLElement>(".flag")];
    const a = new Float32Array(flags.length);
    const v = new Float32Array(flags.length);
    let at: { x: number; y: number }[] = [];
    const measure = () => {
      const top = window.scrollY;
      at = flags.map((f) => {
        const b = f.parentElement!.getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top + top + b.height / 2 };
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    const off = onTickInView(root, (dt) => {
      const k = Math.min(1, dt * 60);
      const top = window.scrollY;
      for (let i = 0; i < flags.length; i++) {
        const y = at[i].y - top;
        if (y < -160 || y > innerHeight + 160) continue;
        const target = -pushAt(at[i].x, y) * 26;
        v[i] = (v[i] + (target - a[i]) * 0.05 * k) * (1 - 0.055 * k);
        a[i] += v[i] * k;
        flags[i].style.transform = `rotate(${a[i].toFixed(2)}deg) skewX(${(a[i] * 0.35).toFixed(2)}deg)`;
      }
    });
    return () => {
      ro.disconnect();
      off();
    };
  }, []);

  return (
    <section id="stack" className="stack" data-ground="sky">
      <WindText as="h2" text="What I string together" />
      <div ref={ref} className="strings">
        {stack.map((s, k) => (
          <div key={s.group} className="string" data-tilt={k % 2 ? "up" : "down"}>
            <h3>{s.group}</h3>
            <div className="line">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <path d="M0,0 Q50,200 100,0" vectorEffect="non-scaling-stroke" />
              </svg>
              <ul style={{ "--n": s.items.length } as React.CSSProperties}>
                {s.items.map((t, i) => (
                  <li key={t} style={{ "--i": i } as React.CSSProperties}>
                    <span className="flag" data-hue={(i + k * 2) % 6} data-cut={(i + k) % 3}>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <ul className="services">
        {services.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
