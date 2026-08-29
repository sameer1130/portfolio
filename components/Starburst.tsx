"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { site, heroRays } from "@/lib/data";

/** Star polygon in percentage space — shared by the CSS clip and the SVG outline. */
const SPIKES = 12;
const points = Array.from({ length: SPIKES * 2 }, (_, i) => {
  const r = i % 2 === 0 ? 50 : 39;
  const a = (Math.PI / SPIKES) * i - Math.PI / 2;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)] as const;
});
const clipPath = `polygon(${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`;
const svgPath = `M${points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L")}Z`;

/** Decorative tick rays fanning out from the centre, like a sunburst. */
const TICKS = 44;

export default function Starburst() {
  const wrap = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 130, damping: 20, mass: 0.4 });
  const y = useSpring(my, { stiffness: 130, damping: 20, mass: 0.4 });
  // the avatar leans further than the rings behind it
  const avatarX = useTransform(x, (v) => v * 1.9);
  const avatarY = useTransform(y, (v) => v * 1.9);

  const onMove = (e: React.MouseEvent) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 26);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 26);
  };

  return (
    <div
      ref={wrap}
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="group relative mx-auto grid aspect-square w-[clamp(9.5rem,min(21vw,29vh),15.5rem)] place-items-center"
    >
      {/* ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 62%)",
        }}
      />

      {/* sunburst tick rays */}
      <motion.svg
        aria-hidden
        style={{ x, y }}
        viewBox="0 0 400 400"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <g className="origin-center animate-spin-slow" style={{ animationDuration: "120s" }}>
          {Array.from({ length: TICKS }, (_, i) => {
            const a = ((Math.PI * 2) / TICKS) * i;
            const long = i % 4 === 0;
            const r1 = long ? 118 : 130;
            const r2 = long ? 166 : 146;
            return (
              <line
                key={i}
                x1={(200 + r1 * Math.cos(a)).toFixed(2)}
                y1={(200 + r1 * Math.sin(a)).toFixed(2)}
                x2={(200 + r2 * Math.cos(a)).toFixed(2)}
                y2={(200 + r2 * Math.sin(a)).toFixed(2)}
                stroke="var(--accent)"
                strokeWidth={long ? 1.4 : 0.8}
                strokeLinecap="round"
                opacity={long ? 0.55 : 0.22}
              />
            );
          })}
        </g>
        <circle
          cx="200"
          cy="200"
          r="110"
          fill="none"
          stroke="var(--line)"
          strokeDasharray="2 7"
          className="origin-center animate-spin-slow"
          style={{ animationDuration: "90s", animationDirection: "reverse" }}
        />
      </motion.svg>

      {/* orbiting stack labels — the ring turns, each label counter-turns to stay upright */}
      <motion.div
        aria-hidden
        style={{ x, y }}
        className="pointer-events-none absolute inset-0 hidden opacity-40 transition-opacity duration-500 group-hover:opacity-95 sm:block"
      >
        <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: "150s" }}>
          {heroRays.map((label, i) => {
            const a = (360 / heroRays.length) * i;
            return (
              // full-size frame rotated to the ray's angle; the label rides at 12 o'clock
              <div key={label} className="absolute inset-0" style={{ transform: `rotate(${a}deg)` }}>
                <div className="absolute left-1/2 top-0" style={{ transform: `rotate(${-a}deg)` }}>
                  <div
                    className="animate-spin-slow"
                    style={{ animationDuration: "150s", animationDirection: "reverse" }}
                  >
                    <span className="eyebrow block -translate-x-1/2 whitespace-nowrap text-[9px] leading-none">
                      {label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* the avatar, clipped to the star */}
      <motion.div
        style={{ x: avatarX, y: avatarY }}
        className="relative h-[46%] w-[46%]"
      >
        <div
          className="relative h-full w-full overflow-hidden"
          style={{ clipPath }}
        >
          <Image
            src={site.avatar}
            alt={`Portrait of ${site.name}`}
            fill
            priority
            sizes="(max-width: 768px) 26vw, 116px"
            className="scale-[1.06] object-cover transition-transform duration-700 group-hover:scale-[1.14]"
          />
        </div>
        {/* accent outline traced over the same star */}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d={svgPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </motion.div>
    </div>
  );
}
