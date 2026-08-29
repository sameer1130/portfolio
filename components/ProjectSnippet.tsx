"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/lib/data";
import { lenisRef } from "@/lib/lenis";
import { EASE } from "@/lib/motion";
import { ArrowUpRight, Github } from "./Icons";

/**
 * The snippet that opens when you click a card on the globe: the project's shot,
 * what it is, what it's built with, and where to go next. Arrows step through the
 * rest of the set without closing.
 */
export default function ProjectSnippet({
  project,
  onClose,
  onPrev,
  onNext,
  position,
}: {
  project: Project | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  position: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const open = Boolean(project);

  // freeze the page behind the overlay
  useEffect(() => {
    if (!open) return;
    restoreFocus.current = document.activeElement as HTMLElement;
    lenisRef.current?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      lenisRef.current?.start();
      restoreFocus.current?.focus?.();
    };
  }, [open]);

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "Tab" && panel.current) {
        // keep focus inside the dialog
        const f = panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    if (!open) return;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onKey]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center p-4 pb-24 sm:p-6 md:pb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={onClose}
            aria-hidden
          />

          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} — project details`}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.42, ease: EASE }}
            className="glass relative grid max-h-[86svh] w-full max-w-5xl overflow-hidden rounded-3xl outline-none md:grid-cols-2"
          >
            {/* shot */}
            <div className="relative aspect-[16/10] max-h-[32svh] w-full shrink-0 overflow-hidden bg-surface md:aspect-auto md:max-h-none md:h-full">
              {project.image ? (
                <Image
                  key={project.image}
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="object-cover object-left-top"
                />
              ) : (
                <div className="dot-grid grid h-full min-h-[14rem] place-items-center">
                  <span className="display px-6 text-center text-3xl text-line-strong">
                    {project.title}
                  </span>
                </div>
              )}
              <span className="absolute bottom-4 left-5 display text-3xl text-white/90 drop-shadow">
                {project.n}
              </span>
            </div>

            {/* details */}
            <div className="no-scrollbar overflow-y-auto p-7 md:p-9">
              <div className="flex items-center justify-between gap-4">
                <p className="eyebrow text-accent">{project.kind}</p>
                <span className="eyebrow">{project.year}</span>
              </div>

              <h3 className="display mt-4 text-[clamp(1.8rem,4vw,2.6rem)]">{project.title}</h3>

              <p className="mt-5 text-pretty leading-relaxed text-muted">{project.description}</p>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {project.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    Visit site
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    <Github className="h-4 w-4" />
                    Source
                  </a>
                )}
              </div>

              {project.note && (
                <p className="mt-5 inline-flex rounded-full border border-dashed border-line-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  {project.note}
                </p>
              )}

              {/* stepper */}
              <div className="mt-9 flex items-center justify-between border-t border-line pt-5">
                <span className="eyebrow">{position}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous project"
                    className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-accent hover:text-accent"
                  >
                    <ArrowUpRight className="h-4 w-4 -rotate-[135deg]" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next project"
                    className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-accent hover:text-accent"
                  >
                    <ArrowUpRight className="h-4 w-4 rotate-45" />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-line bg-elevated/80 text-muted backdrop-blur transition-colors hover:border-accent hover:text-accent"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
