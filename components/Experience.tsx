"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { experience, education, site } from "@/lib/data";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import { ArrowUpRight, Doc } from "./Icons";

export default function Experience() {
  const rail = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: rail,
    offset: ["start 75%", "end 65%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });

  return (
    <section id="experience" className="relative mx-auto max-w-shell px-5 py-24 md:py-36">
      <SectionHeading
        index="03"
        label="Experience"
        title="Where I've"
        accent="done the work"
        note="Since 2020"
      />

      <div ref={rail} className="relative pl-8 md:pl-14">
        {/* the rail, drawn in as you scroll past it */}
        <div className="absolute left-0 top-2 h-full w-px bg-line md:left-2" aria-hidden>
          <motion.div style={{ scaleY: fill }} className="h-full w-full origin-top bg-accent" />
        </div>

        {experience.map((job) => (
          <Reveal key={job.company} className="relative pb-16">
            <span
              aria-hidden
              className="absolute -left-8 top-2 grid h-3 w-3 place-items-center rounded-full border border-accent bg-bg md:-left-[3.4rem]"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full bg-accent ${
                  job.current ? "animate-pulse-ring" : ""
                }`}
              />
            </span>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">{job.company}</h3>
              <span className="eyebrow text-accent">{job.period}</span>
            </div>
            <p className="eyebrow mt-2">
              {job.role} · {job.location}
            </p>

            <ul className="mt-6 space-y-3 border-l border-line pl-5">
              {job.bullets.map((b) => (
                <li key={b} className="text-pretty text-sm leading-relaxed text-muted md:text-base">
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}

        {/* education */}
        <Reveal className="relative pb-16">
          <span
            aria-hidden
            className="absolute -left-8 top-2 grid h-3 w-3 place-items-center rounded-full border border-line-strong bg-bg md:-left-[3.4rem]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-faint" />
          </span>
          <p className="eyebrow">Education</p>
          <dl className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-line sm:grid-cols-2">
            {education.map((e) => (
              <div key={e.degree} className="bg-surface p-6">
                <dt className="text-lg font-semibold tracking-tight">{e.degree}</dt>
                <dd className="mt-2 text-sm text-muted">{e.school}</dd>
                <dd className="eyebrow mt-3">
                  {e.location} · {e.period}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* now */}
        <Reveal className="relative">
          <span
            aria-hidden
            className="absolute -left-8 top-2 grid h-3 w-3 place-items-center rounded-full border border-line-strong bg-bg md:-left-[3.4rem]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-faint" />
          </span>
          <p className="eyebrow">Now</p>
          <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-muted">
            Shipping production Django and Next.js at PixelDust, and building side projects that push
            on distributed systems, real-time transport and payments.
          </p>
          <a
            href={site.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-7 inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
          >
            <Doc className="h-4 w-4" />
            Full résumé
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
