"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { nav, site, type SectionId } from "@/lib/data";
import { EASE } from "@/lib/motion";
import ThemeToggle from "./ThemeToggle";
import { ArrowUpRight } from "./Icons";

/** Tracks which section is currently under the top third of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState<SectionId>("home");

  useEffect(() => {
    const sections = nav
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id as SectionId);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return active;
}

export default function Dock() {
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 220);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* reading progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-accent"
        aria-hidden
      />

      {/* corner rails — location left, theme right */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden items-start justify-between p-5 lg:flex">
        <a
          href="#contact"
          className="eyebrow pointer-events-auto flex items-center gap-2 transition-colors hover:text-ink"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-accent" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          {site.location}
        </a>
        <div className="pointer-events-auto">
          <ThemeToggle />
        </div>
      </div>

      {/* ---------- desktop dock ---------- */}
      <motion.nav
        aria-label="Primary"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
        className="fixed inset-x-0 top-4 z-[65] hidden justify-center px-4 md:flex"
      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 320, damping: 34 }}
          className="glass flex items-center gap-1 rounded-full p-1.5 pr-2"
        >
          {/* identity / availability — morphs once you scroll past the hero */}
          <motion.div layout className="flex items-center gap-2 pl-1 pr-2">
            <span className="relative block h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-line">
              <Image src={site.avatar} alt="" fill sizes="28px" className="object-cover" />
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              {scrolled && site.available && (
                <motion.span
                  key="status"
                  layout
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-xs font-medium text-muted"
                >
                  Available for work
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          <span className="mx-1 h-5 w-px bg-line" />

          <ul className="flex items-center gap-0.5">
            {nav.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative block rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      isActive ? "text-accent-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="dock-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-accent"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <span className="mx-1 h-5 w-px bg-line" />

          <a
            href={site.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-full border border-line-strong px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            Résumé
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </motion.nav>

      {/* ---------- mobile bar ---------- */}
      <div className="fixed inset-x-0 top-0 z-[65] flex items-center justify-between p-3 md:hidden">
        <a href="#home" className="glass flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5">
          <span className="relative block h-7 w-7 overflow-hidden rounded-full">
            <Image src={site.avatar} alt="" fill sizes="28px" className="object-cover" />
          </span>
          <span className="text-[13px] font-semibold">{site.firstName}</span>
        </a>
        <ThemeToggle compact id="mobile" />
      </div>

      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-[65] flex justify-center p-3 md:hidden"
      >
        <ul className="glass no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1.5">
          {nav.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`relative block whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    isActive ? "text-accent-ink" : "text-muted"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dock-pill-mobile"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
