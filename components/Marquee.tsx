import { marqueeItems } from "@/lib/data";

/** Endless ticker of the stack — replaces the old grid of raster icon chips. */
export default function Marquee() {
  const row = [...marqueeItems, ...marqueeItems];
  return (
    <div
      className="mask-fade-x relative border-y border-line py-4"
      aria-hidden
      style={{ "--marquee-duration": "55s" } as React.CSSProperties}
    >
      <div className="flex w-max animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="flex shrink-0 items-center gap-10">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-faint">
              {item}
            </span>
            <span className="h-1 w-1 rounded-full bg-accent opacity-60" />
          </span>
        ))}
      </div>
    </div>
  );
}
