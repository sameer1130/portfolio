import { projects, site } from "@/lib/data";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import ProjectGlobe from "./ProjectGlobe";
import { FeatureCard, CompactCard } from "./ProjectCard";
import { ArrowUpRight } from "./Icons";

export default function Work() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="work" className="relative mx-auto max-w-shell px-5 py-24 md:py-36">
      <SectionHeading
        index="02"
        label="Selected work"
        title="Things I've"
        accent="actually built"
        note={`${projects.length} projects`}
      />

      {/* every project, orbiting */}
      <Reveal className="-mt-6 mb-24 md:mb-32">
        <ProjectGlobe />
      </Reveal>

      <div className="space-y-24 md:space-y-32">
        {featured.map((p, i) => (
          <Reveal key={p.n}>
            <FeatureCard project={p} flip={i % 2 === 1} />
          </Reveal>
        ))}
      </div>

      <div className="mt-24 grid gap-x-8 gap-y-16 sm:grid-cols-2 md:mt-32">
        {rest.map((p, i) => (
          <Reveal key={p.n} delay={(i % 2) * 0.08}>
            <CompactCard project={p} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-20 flex justify-center">
        <a
          href={site.github}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
        >
          Everything on GitHub
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </Reveal>
    </section>
  );
}
