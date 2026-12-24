import Links from "./Links";
import WindText from "./WindText";
import { projects, walk } from "@/lib/data";

const walked = new Set<string>(walk.map((w) => w.n));

/** Everything again, flat and scannable, for anyone who would rather not walk. */
export default function AllWork() {
  return (
    <section className="all" data-ground="sky">
      <WindText as="h2" text={`All ${projects.length} projects, folded flat`} />
      <ul>
        {projects.map((p) => (
          <li key={p.n}>
            <h3>{p.title}</h3>
            <p className="all-kind">{p.kind}<br /> {p.year}</p>
            <p className="all-what">{walked.has(p.n) ? p.tags.join(", ") : p.description}</p>
            <Links project={{ ...p, note: undefined }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
