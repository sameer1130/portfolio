"use client";

import { useEffect, useRef } from "react";
import { gust, onTickInView, wind } from "@/lib/wind";

/** The loose lower edge of a coloured section, lifting over whatever comes next. */
export default function Hem({ colour }: { colour: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const draw = () => {
      const w = el.clientWidth || 1200;
      const n = 36;
      const at = (i: number) => {
        const x = (i / n) * w;
        return [x, 14 + 34 * wind.strength * gust(x * 0.0065, 3, wind.t * 0.8) + Math.abs(wind.scroll) * 5];
      };
      let d = `M0,0 L${w},0 L${at(n).map((v) => v.toFixed(1)).join(",")}`;
      for (let i = n - 1; i >= 0; i--) {
        const [x0, y0] = at(i + 1);
        const [x, y] = at(i);
        const m = (x0 + x) / 2;
        d += ` C${m.toFixed(1)},${y0.toFixed(1)} ${m.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
      }
      path.current?.setAttribute("d", `${d}Z`);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    const off = onTickInView(el, draw);
    return () => {
      ro.disconnect();
      off();
    };
  }, []);

  return (
    <svg ref={svg} className="hem" aria-hidden>
      <path ref={path} fill={colour} />
    </svg>
  );
}
