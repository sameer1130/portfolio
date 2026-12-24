"use client";

import { useEffect, useRef } from "react";
import Links from "./Links";
import { projects, walk } from "@/lib/data";

const stops = walk.map((w) => ({ ...w, project: projects.find((p) => p.n === w.n)! }));

export default function Walk() {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const captions = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/lib/scenes/walk").then(({ mountWalk }) => {
      if (gone || !canvas.current || !track.current) return;
      stop = mountWalk(
        canvas.current,
        track.current,
        stops.map((s) => ({ silk: s.silk, print: s.print, image: s.project.image })),
        (i, v) => {
          const el = captions.current[i];
          if (!el) return;
          el.style.opacity = v.toFixed(3);
          el.style.translate = `0 ${((1 - v) * 28).toFixed(1)}px`;
          el.style.pointerEvents = v > 0.5 ? "auto" : "none";
        },
      );
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <section id="work" className="walk" data-ground="sky" aria-labelledby="work-h">
      <h2 id="work-h" className="sr-only">Selected work</h2>
      <div className="walk-stage">
        <canvas ref={canvas} aria-hidden />
      </div>
      <div ref={track} className="walk-track">
        {stops.map(({ project: p }, i) => (
          <article key={p.n} className="stop" data-side={i % 2 ? "right" : "left"}>
            <div className="stop-pin">
              <div className="stop-text" ref={(el) => void (captions.current[i] = el)}>
                <h3>{p.title}</h3>
                <p className="stop-kind">{p.kind}, {p.year}</p>
                <p>{p.description}</p>
                <p className="tags">{p.tags.join(", ")}</p>
                <Links project={p} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
