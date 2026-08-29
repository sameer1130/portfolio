"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Github } from "./Icons";
import type { Project } from "@/lib/data";

function Tags({ items }: { items: readonly string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <span
          key={t}
          className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint"
        >
          {t}
        </span>
      ))}
    </div>
  );
}

/** The link a card's artwork points at — live site first, source second. */
const primaryHref = (p: Project) => p.live ?? p.github;

function Links({ project }: { project: Project }) {
  if (!project.live && !project.github && !project.note) return null;
  return (
    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      {project.live && (
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-2 border-b border-line-strong pb-1 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
        >
          Visit site
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-2 border-b border-transparent pb-1 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
        >
          <Github className="h-4 w-4" />
          Source
        </a>
      )}
      {project.note && (
        <span className="rounded-full border border-dashed border-line-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
          {project.note}
        </span>
      )}
    </div>
  );
}

/** Image panel with a scroll-linked parallax drift and a hover colour lift. */
function Media({ project, tall }: { project: Project; tall?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  const shell = `relative overflow-hidden rounded-2xl border border-line bg-surface ${
    tall ? "aspect-[4/3] md:aspect-[16/11]" : "aspect-[4/3]"
  }`;

  // projects without artwork get a typographic plate instead of a broken image
  if (!project.image) {
    return (
      <div className={`${shell} dot-grid grid place-items-center`}>
        <span className="display px-6 text-center text-3xl text-line-strong md:text-4xl">
          {project.title}
        </span>
        <span className="absolute bottom-5 left-5 display text-3xl text-faint md:text-4xl">
          {project.n}
        </span>
      </div>
    );
  }

  return (
    <div ref={ref} className={shell}>
      <motion.div style={{ y }} className="absolute -top-[8%] inset-x-0 h-[116%]">
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-top saturate-[0.7] transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:saturate-100"
        />
      </motion.div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
        <span className="display text-3xl text-white/90 md:text-4xl">{project.n}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
          {project.year}
        </span>
      </div>
    </div>
  );
}

function MediaLink({ project, tall }: { project: Project; tall?: boolean }) {
  const href = primaryHref(project);
  if (!href) return <Media project={project} tall={tall} />;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${project.title}`}
      className="block"
    >
      <Media project={project} tall={tall} />
    </a>
  );
}

export function FeatureCard({ project, flip }: { project: Project; flip?: boolean }) {
  return (
    <article className="group grid items-center gap-8 md:grid-cols-12 md:gap-12">
      <div className={`md:col-span-7 ${flip ? "md:order-2 md:col-start-6" : ""}`}>
        <MediaLink project={project} tall />
      </div>

      <div className={`md:col-span-5 ${flip ? "md:order-1 md:col-start-1 md:row-start-1" : ""}`}>
        <p className="eyebrow text-accent">{project.kind}</p>
        <h3 className="display mt-4 text-[clamp(1.9rem,4.4vw,3rem)]">{project.title}</h3>
        <p className="mt-5 text-pretty leading-relaxed text-muted">{project.description}</p>
        <div className="mt-6">
          <Tags items={project.tags} />
        </div>
        <Links project={project} />
      </div>
    </article>
  );
}

export function CompactCard({ project }: { project: Project }) {
  const href = primaryHref(project);
  return (
    <article className="group">
      <MediaLink project={project} />
      <div className="flex items-start justify-between gap-4 pt-5">
        <div>
          <p className="eyebrow text-accent">{project.kind}</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight">
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className="link-wipe">
                {project.title}
              </a>
            ) : (
              project.title
            )}
          </h3>
        </div>
        {href && (
          <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition-colors duration-300 group-hover:border-accent group-hover:text-accent">
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        )}
      </div>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted">{project.description}</p>
      <div className="mt-5">
        <Tags items={project.tags} />
      </div>
      {project.note && (
        <p className="mt-4 inline-flex rounded-full border border-dashed border-line-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
          {project.note}
        </p>
      )}
    </article>
  );
}
