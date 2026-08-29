"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/data";
import { Arrow } from "./Icons";

/** Live clock in Sameer's timezone — the kind of small human detail the refs use. */
function LocalTime() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () =>
      setNow(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: site.timeZone,
        }).format(new Date())
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="eyebrow tabular-nums">
      {now ? `${now} IST` : "—"}
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line">
      {/* oversized wordmark, cropped by the viewport */}
      <div className="mx-auto max-w-shell px-5 pt-16">
        <span
          aria-hidden
          className="display block select-none text-center text-[clamp(3.5rem,17vw,15rem)] leading-[0.8] text-transparent"
          style={{ WebkitTextStroke: "1px var(--line-strong)" }}
        >
          Sameer Kamble
        </span>
      </div>

      <div className="mx-auto flex max-w-shell flex-col items-center gap-5 px-5 py-10 pb-28 md:flex-row md:justify-between md:pb-10">
        <span className="eyebrow">
          © {new Date().getFullYear()} {site.name}
        </span>

        <div className="flex items-center gap-6">
          <LocalTime />
          <a
            href="#home"
            className="eyebrow group flex items-center gap-2 transition-colors hover:text-ink"
          >
            Back to top
            <Arrow className="h-3.5 w-3.5 -rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
