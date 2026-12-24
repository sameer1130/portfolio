import type { Project } from "@/lib/data";

export default function Links({ project: p }: { project: Project }) {
  if (!p.live && !p.github) return null;
  return (
    <p className="links">
      {p.live && (
        <a href={p.live} target="_blank" rel="noopener noreferrer">
          Visit<span className="sr-only"> {p.title}</span>
        </a>
      )}
      {p.github && (
        <a href={p.github} target="_blank" rel="noopener noreferrer">
          Source<span className="sr-only"> for {p.title}</span>
        </a>
      )}
      {p.note && <span>{p.note}</span>}
    </p>
  );
}
