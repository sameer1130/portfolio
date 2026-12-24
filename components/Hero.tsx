"use client";

import { useEffect, useRef } from "react";
import WindText from "./WindText";
import { site } from "@/lib/data";
import { compass, type WindReading } from "@/lib/weather";
import { setWind } from "@/lib/wind";

export default function Hero({ reading }: { reading: WindReading }) {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setWind(reading);
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/lib/scenes/hero").then(({ mountHero }) => {
      if (!gone && canvas.current && host.current) stop = mountHero(canvas.current, host.current);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [reading]);

  return (
    <section ref={host} id="top" className="hero" data-ground="sky">
      <canvas ref={canvas} className="hero-silk" aria-hidden />
      <span className="hero-plain" aria-hidden>{site.firstName}</span>
      <div className="hero-foot">
        <WindText
          as="h1"
          prefix={`${site.name}, ${site.role}.`}
          text="My name means breeze. You never see it, only what it moves. Same goes for a good backend."
          flex={16}
        />
        <div className="hero-side">
          <p>
            Full stack software engineer, backend first. Django, Python, Kafka and React, currently
            at PixelDust in Mumbai. M.Eng, Concordia. {site.available && <strong>Open to work.</strong>}
          </p>
          <p className="hero-acts">
            <a className="btn" href="#work">See the work</a>
            <a className="btn quiet" href={`mailto:${site.email}`}>Email me</a>
          </p>
          <p className="hero-wind">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden style={{ rotate: `${reading.from + 180}deg` }}>
              <path d="M12 2 L19 21 L12 16.5 L5 21 Z" />
            </svg>
            <span>
              {reading.at
                ? `This page moves in Mumbai's wind: ${reading.speed} km/h from the ${compass(reading.from)}, gusting ${reading.gust}, read at ${reading.at}.`
                : "Mumbai's wind reading is unavailable right now, so this is a typical sea breeze."}{" "}
              Move fast to add your own.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
