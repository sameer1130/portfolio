import Reveal from "./Reveal";

/** Numbered, rule-topped section header used by every section below the hero. */
export default function SectionHeading({
  index,
  label,
  title,
  accent,
  note,
}: {
  index: string;
  label: string;
  title: string;
  accent?: string;
  note?: string;
}) {
  return (
    <Reveal className="mb-14 md:mb-20">
      <div className="flex items-baseline gap-4 border-t border-line pt-5">
        <span className="eyebrow text-accent">{index}</span>
        <span className="eyebrow">{label}</span>
        {note && <span className="eyebrow ml-auto hidden sm:block">{note}</span>}
      </div>
      <h2 className="display mt-6 text-display-sm">
        {title}
        {accent && <span className="serif-accent text-accent"> {accent}</span>}
      </h2>
    </Reveal>
  );
}
