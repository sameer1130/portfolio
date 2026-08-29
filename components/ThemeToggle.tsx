"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "./Icons";

type Theme = "dark" | "light";

/**
 * Sun / moon capsule. The active half slides under the icons via a shared
 * layoutId, the way the reference sites do it.
 */
export default function ThemeToggle({
  compact = false,
  id = "desktop",
}: {
  compact?: boolean;
  /** layout animations need a distinct id when the toggle is rendered twice */
  id?: string;
}) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);

  const apply = (next: Theme) => {
    setTheme(next);
    document.documentElement.classList.toggle("light", next === "light");
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  const size = compact ? "h-8 w-8" : "h-9 w-9";

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="relative flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5"
    >
      {(["light", "dark"] as const).map((t) => {
        const active = mounted && theme === t;
        const Icon = t === "light" ? Sun : Moon;
        return (
          <button
            key={t}
            type="button"
            onClick={() => apply(t)}
            aria-label={`${t} theme`}
            aria-pressed={active}
            className={`relative grid ${size} place-items-center rounded-full transition-colors`}
          >
            {active && (
              <motion.span
                layoutId={`theme-pill-${id}`}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-full bg-accent"
              />
            )}
            <Icon
              className={`relative z-10 h-[15px] w-[15px] transition-colors ${
                active ? "text-accent-ink" : "text-faint"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
