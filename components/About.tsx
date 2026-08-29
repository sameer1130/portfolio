"use client";

import { motion } from "framer-motion";
import { bio, stats, services } from "@/lib/data";
import { serviceIcons } from "./Icons";
import SectionHeading from "./SectionHeading";
import Reveal, { RevealGroup, revealChild } from "./Reveal";

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-shell px-5 py-24 md:py-36">
      <SectionHeading
        index="01"
        label="About"
        title="Backend first,"
        accent="but never only"
        note="2+ years full-time"
      />

      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        {/* the prose */}
        <div className="lg:col-span-7">
          <Reveal>
            <p className="text-pretty text-xl leading-relaxed md:text-2xl md:leading-[1.5]">
              {bio[0]}
            </p>
          </Reveal>
          <div className="mt-8 space-y-6 text-base leading-relaxed text-muted md:text-lg">
            {bio.slice(1).map((p, i) => (
              <Reveal key={i} delay={0.05 * (i + 1)}>
                <p className="text-pretty">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>

        {/* the numbers */}
        <div className="lg:col-span-5">
          <RevealGroup className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
            {stats.map((s) => (
              <motion.div
                key={s.label}
                variants={revealChild}
                className="bg-bg p-6 transition-colors duration-300 hover:bg-surface md:p-8"
              >
                <div className="display text-4xl text-accent md:text-5xl">{s.value}</div>
                <div className="eyebrow mt-3">{s.label}</div>
              </motion.div>
            ))}
          </RevealGroup>
        </div>
      </div>

      {/* what I'm doing */}
      <div className="mt-24 md:mt-32">
        <Reveal className="mb-10 flex items-baseline gap-4 border-t border-line pt-5">
          <span className="eyebrow text-accent">01.1</span>
          <span className="eyebrow">What I&apos;m doing</span>
        </Reveal>

        <RevealGroup className="grid gap-4 sm:grid-cols-2">
          {services.map((s) => {
            const Icon = serviceIcons[s.id as keyof typeof serviceIcons];
            return (
              <motion.article
                key={s.id}
                variants={revealChild}
                className="group card relative overflow-hidden p-7 transition-colors duration-500 hover:border-line-strong md:p-9"
              >
                {/* accent bloom follows the hover */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: "var(--accent-soft)" }}
                />
                <div className="relative">
                  <Icon className="h-7 w-7 text-accent" strokeWidth={1.4} />
                  <h3 className="mt-6 text-xl font-semibold tracking-tight md:text-2xl">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-pretty text-sm leading-relaxed text-muted md:text-base">
                    {s.description}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {s.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
