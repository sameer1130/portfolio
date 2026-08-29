"use client";

import { motion, type Variants } from "framer-motion";
import { site } from "@/lib/data";
import { EASE } from "@/lib/motion";
import Starburst from "./Starburst";
import { ArrowUpRight, Github, Mail } from "./Icons";

/** Each headline line rises out from behind a mask. */
const line: Variants = {
  hidden: { y: "115%" },
  show: (i: number) => ({
    y: "0%",
    transition: { duration: 0.9, ease: EASE, delay: 0.25 + i * 0.08 },
  }),
};

const fade: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE, delay: 0.55 + i * 0.09 },
  }),
};

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-24 pt-24 md:pb-12 md:pt-[4.5rem]"
    >
      {/* faint dot field, fading out toward the edges */}
      <div
        aria-hidden
        className="dot-grid pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black, transparent)",
        }}
      />

      <div className="relative w-full max-w-shell">
        <motion.p
          custom={0}
          variants={fade}
          initial="hidden"
          animate="show"
          className="eyebrow mb-2 text-center"
        >
          Hello — I&apos;m {site.name}, a
        </motion.p>

        <Starburst />

        {/* the statement */}
        <h1 className="display mt-3 text-center text-[clamp(2.4rem,min(9.2vw,12.5vh),6.25rem)]">
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block">
              Full-stack
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block">
              developer <span className="serif-accent text-accent">who ships</span>
            </motion.span>
          </span>
        </h1>

        <motion.p
          custom={1}
          variants={fade}
          initial="hidden"
          animate="show"
          className="mx-auto mt-6 max-w-2xl text-balance text-center text-base leading-relaxed text-muted md:text-lg"
        >
          Two years shipping production Django and Next.js — {" "}
          <span className="text-ink">REST APIs, async pipelines and multi-cloud deploys</span>.
          M.Eng from Concordia, building from{" "}
          <a href="#contact" className="link-wipe text-ink">
            Mumbai
          </a>
          .
        </motion.p>

        {/* actions */}
        <motion.div
          custom={2}
          variants={fade}
          initial="hidden"
          animate="show"
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href={`mailto:${site.email}`}
            className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-accent-ink transition-transform duration-300 ease-out hover:-translate-y-0.5"
          >
            <Mail className="h-4 w-4" />
            Send a mail
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 text-sm font-semibold transition-colors duration-300 hover:border-accent hover:text-accent"
          >
            <Github className="h-4 w-4" />
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          {site.available && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{ delay: 1.05, type: "spring", stiffness: 240, damping: 13 }}
              className="ml-1 block rounded-md bg-accent px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-accent-ink shadow-[3px_3px_0_0_var(--line-strong)]"
            >
              Open to work
            </motion.span>
          )}
        </motion.div>
      </div>

      {/* scroll cue */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="eyebrow absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 transition-colors hover:text-ink [@media(min-width:768px)_and_(min-height:860px)]:flex"
      >
        Scroll
        <span className="relative block h-8 w-px overflow-hidden bg-line">
          <motion.span
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-x-0 h-4 bg-accent"
          />
        </span>
      </motion.a>
    </section>
  );
}
