"use client";

import { useEffect, useRef } from "react";
import { nav, site } from "@/lib/data";

type Sky = "day" | "night";

function flipSky() {
  const root = document.documentElement;
  const next: Sky = root.dataset.sky === "night" ? "day" : "night";
  const apply = () => {
    root.dataset.sky = next;
    try {
      localStorage.setItem("sky", next);
    } catch {}
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) apply();
  else document.startViewTransition(apply);
}

export default function Nav() {
  const ref = useRef<HTMLElement>(null);

  // the bar takes its ink from whichever ground is passing under it
  useEffect(() => {
    const grounds = [...document.querySelectorAll<HTMLElement>("[data-ground]")];
    let last = scrollY;
    const read = () => {
      // step aside while reading down the page, come back on the way up
      const moved = scrollY - last;
      if (ref.current && Math.abs(moved) > 6) {
        ref.current.toggleAttribute("data-away", moved > 0 && scrollY > 120);
        last = scrollY;
      }
      const under = grounds.findLast((g) => {
        // coloured sections hang about 40px over the sky that follows them
        const overhang = g.dataset.ground === "sky" && g !== grounds[0] ? 44 : 0;
        return g.getBoundingClientRect().top + overhang <= 30;
      });
      if (ref.current && under) ref.current.dataset.on = under.dataset.ground;
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);

  return (
    <header ref={ref} className="nav" data-on="sky">
      <a href="#top" className="nav-name">{site.name}</a>
      <nav aria-label="Main">
        {nav.map((n) => (
          <a key={n.id} href={`#${n.id}`}>{n.label}</a>
        ))}
      </nav>
      <div className="nav-end">
        <a href={site.resume} target="_blank" rel="noopener">Résumé</a>
        <button type="button" onClick={flipSky} >
          <span className="to-night">Night</span>
          <span className="to-day">Day</span>
          <span className="sr-only"> sky</span>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            <circle className="orb" cx="12" cy="12" r="8" />
            <circle className="bite" cx="17" cy="9" r="7" />
          </svg>
        </button>
      </div>
    </header>
  );
}
