"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { globeProjects } from "@/lib/data";
import ProjectSnippet from "./ProjectSnippet";

/**
 * Projects arranged on a rotating sphere.
 *
 * Points come from a Fibonacci (golden-angle) distribution so they spread evenly
 * over the sphere instead of bunching at the poles. Each card is then rotated to
 * sit tangent to the surface — rotateY aims it around the equator, rotateX tips it
 * toward its latitude — and `backface-visibility: hidden` drops the far hemisphere
 * so you only ever see the side facing you.
 */
const SLOTS = 42;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const DEG = 180 / Math.PI;

/** Rounded so the server and client serialise identical strings (no hydration diff). */
const points = Array.from({ length: SLOTS }, (_, i) => {
  const y = 1 - (2 * i + 1) / SLOTS;
  const ring = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN_ANGLE * i;
  const x = Math.cos(theta) * ring;
  const z = Math.sin(theta) * ring;
  return {
    x: x.toFixed(4),
    y: y.toFixed(4),
    z: z.toFixed(4),
    rotY: (Math.atan2(x, z) * DEG).toFixed(3),
    rotX: (-Math.asin(y) * DEG).toFixed(3),
  };
});

const TILT = -12;
const SPEED = 360 / 80; // deg per second — one turn every 80s
const DRAG_THRESHOLD = 5; // px before a press counts as a drag rather than a click

export default function ProjectGlobe() {
  const orbit = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const velocity = useRef(0);
  const paused = useRef(false);
  const frozen = useRef(false);
  const dragging = useRef(false);
  /** true when the last press moved far enough to be a drag — that click is ignored */
  const dragged = useRef(false);
  const [hint, setHint] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  frozen.current = openIndex !== null;

  useEffect(() => {
    const el = orbit.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!dragging.current && !frozen.current) {
        // inertia from the last drag, decaying back to the idle drift
        if (Math.abs(velocity.current) > 0.01) {
          angle.current += velocity.current * dt;
          velocity.current *= 0.94;
        } else if (!paused.current && !reduced) {
          angle.current += SPEED * dt;
        }
      }

      el.style.transform = `rotateX(${TILT}deg) rotateY(${angle.current}deg)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // drag to spin
  useEffect(() => {
    const stage = orbit.current?.closest("[data-globe-stage]") as HTMLElement | null;
    if (!stage) return;

    let startX = 0;
    let startAngle = 0;
    let active = false;

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      active = true;
      dragging.current = true;
      dragged.current = false;
      startX = e.clientX;
      startAngle = angle.current;
      velocity.current = 0;
      // NOTE: deliberately no setPointerCapture here. Capturing on the stage makes the
      // browser retarget the subsequent click to the stage instead of the card under the
      // cursor, which swallowed every card click. Window listeners give us the same
      // "keep tracking outside the element" behaviour without breaking clicks.
    };

    const move = (e: PointerEvent) => {
      if (!active) return;
      const dx = e.clientX - startX;
      if (!dragged.current && Math.abs(dx) > DRAG_THRESHOLD) {
        dragged.current = true;
        setHint(false);
      }
      if (!dragged.current) return;
      const next = startAngle + dx * 0.35;
      velocity.current = (next - angle.current) * 12;
      angle.current = next;
    };

    const up = () => {
      if (!active) return;
      active = false;
      dragging.current = false;
      // dragged.current stays true until the click that follows has been swallowed
    };

    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="relative select-none">
      <div
        data-globe-stage
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
        className="relative mx-auto aspect-square w-full max-w-[46rem] cursor-grab touch-pan-y active:cursor-grabbing
                   [--globe-r:min(38vw,17rem)] sm:[--globe-r:min(34vw,19rem)]
                   [--card-w:clamp(74px,10vw,140px)]"
        style={{ perspective: "1400px" }}
      >
        {/* core glow, so the sphere reads as a volume rather than scattered cards */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, var(--accent-soft), transparent 70%)" }}
        />

        <div className="absolute inset-0 grid place-items-center [transform-style:preserve-3d]">
          <div ref={orbit} className="relative h-px w-px [transform-style:preserve-3d]">
            {points.map((p, i) => {
              const index = i % globeProjects.length;
              const project = globeProjects[index];
              const href = project.live ?? project.github;
              const common = {
                "aria-label": `${project.title} — open details`,
                className:
                  "group absolute left-0 top-0 block cursor-pointer overflow-hidden rounded-[14px] bg-elevated shadow-[0_18px_45px_rgba(0,0,0,0.35)] " +
                  "outline-none transition-[box-shadow] duration-300 [backface-visibility:hidden] " +
                  "hover:shadow-[0_0_0_1.5px_var(--accent),0_18px_45px_rgba(0,0,0,0.45)] " +
                  "focus-visible:shadow-[0_0_0_2px_var(--accent)]",
                style: {
                  width: "var(--card-w)",
                  height: "calc(var(--card-w) * 0.66)",
                  willChange: "transform",
                  transform: [
                    "translate3d(-50%,-50%,0)",
                    `translate3d(calc(var(--globe-r) * ${p.x}), calc(var(--globe-r) * ${p.y}), calc(var(--globe-r) * ${p.z}))`,
                    `rotateY(${p.rotY}deg)`,
                    `rotateX(${p.rotX}deg)`,
                  ].join(" "),
                } as React.CSSProperties,
              };

              const art = (
                <Image
                  src={project.image!}
                  alt={project.title}
                  fill
                  draggable={false}
                  sizes="140px"
                  className="pointer-events-none object-cover object-top"
                />
              );

              // kept as a real link where one exists, so cmd-click still opens the
              // site and crawlers can follow it — a plain click opens the snippet
              return href ? (
                <a
                  key={i}
                  href={href}
                  {...common}
                  onClick={(e) => {
                    if (dragged.current) {
                      e.preventDefault();
                      dragged.current = false;
                      return;
                    }
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                    e.preventDefault();
                    setOpenIndex(index);
                  }}
                >
                  {art}
                </a>
              ) : (
                <button
                  key={i}
                  type="button"
                  {...common}
                  onClick={() => {
                    if (dragged.current) {
                      dragged.current = false;
                      return;
                    }
                    setOpenIndex(index);
                  }}
                >
                  {art}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p
        className={`eyebrow mt-2 text-center transition-opacity duration-500 ${
          hint ? "opacity-100" : "opacity-0"
        }`}
      >
        Drag to spin · click a card for details
      </p>

      <ProjectSnippet
        project={openIndex === null ? null : globeProjects[openIndex]}
        position={
          openIndex === null ? "" : `${openIndex + 1} / ${globeProjects.length}`
        }
        onClose={() => setOpenIndex(null)}
        onPrev={() =>
          setOpenIndex((i) =>
            i === null ? null : (i - 1 + globeProjects.length) % globeProjects.length
          )
        }
        onNext={() =>
          setOpenIndex((i) => (i === null ? null : (i + 1) % globeProjects.length))
        }
      />
    </div>
  );
}
