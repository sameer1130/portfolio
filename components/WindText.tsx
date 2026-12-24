"use client";

import { useEffect, useRef, type ElementType } from "react";
import { onTickInView, pushAt } from "@/lib/wind";

/**
 * Text whose letters stand like grass: each is rooted at the baseline and leans with
 * the air passing over it. Screen readers get the plain sentence.
 */
export default function WindText({
  text,
  as: Tag = "p",
  className,
  flex = 20,
  prefix,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  /** degrees of lean at full push */
  flex?: number;
  /** extra words for screen readers only */
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const letters = [...root.querySelectorAll<HTMLElement>("i")];
    const lean = new Float32Array(letters.length);
    const vel = new Float32Array(letters.length);
    let at: { x: number; y: number }[] = [];
    const measure = () => {
      at = letters.map((l) => {
        // offsets ignore transforms, so leaning letters don't skew the measurement
        let x = l.offsetWidth / 2;
        let y = l.offsetHeight / 2;
        for (let n: HTMLElement | null = l; n; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x, y };
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready.then(measure);
    const off = onTickInView(root, (dt) => {
      const top = window.scrollY;
      const k = Math.min(1, dt * 60);
      for (let i = 0; i < letters.length; i++) {
        const target = pushAt(at[i].x, at[i].y - top) * flex;
        // a damped spring, so letters overshoot when a gust lets go
        vel[i] = (vel[i] + (target - lean[i]) * 0.07 * k) * (1 - 0.13 * k);
        lean[i] += vel[i] * k;
        letters[i].style.transform = `skewX(${(-lean[i]).toFixed(2)}deg)`;
      }
    });
    return () => {
      ro.disconnect();
      off();
    };
  }, [text, flex]);

  return (
    <Tag className={className}>
      <span className="sr-only">{prefix ? `${prefix} ${text}` : text}</span>
      <span ref={ref} aria-hidden className="windtext">
        {text.split(" ").map((word, w) => (
          <span key={w}>
            <b>{[...word].map((c, i) => <i key={i}>{c}</i>)}</b>{" "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
