"use client";

import { motion } from "framer-motion";
import { stack } from "@/lib/data";
import SectionHeading from "./SectionHeading";
import { RevealGroup, revealChild } from "./Reveal";

export default function Stack() {
  return (
    <section id="stack" className="relative mx-auto max-w-shell px-5 py-24 md:py-36">
      <SectionHeading
        index="04"
        label="Stack"
        title="Tools I reach for"
        accent="on purpose"
        note={`${stack.reduce((n, g) => n + g.items.length, 0)} technologies`}
      />

      <div>
        {stack.map((group) => (
          <RevealGroup
            key={group.group}
            stagger={0.03}
            className="grid gap-4 border-t border-line py-7 md:grid-cols-12 md:gap-8 md:py-9"
          >
            <motion.h3
              variants={revealChild}
              className="eyebrow md:col-span-3 md:pt-1.5"
            >
              {group.group}
            </motion.h3>
            <div className="flex flex-wrap gap-2 md:col-span-9">
              {group.items.map((item) => (
                <motion.span
                  key={item}
                  variants={revealChild}
                  className="cursor-default rounded-full border border-line px-4 py-2 text-sm text-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </RevealGroup>
        ))}
        <div className="border-t border-line" />
      </div>
    </section>
  );
}
