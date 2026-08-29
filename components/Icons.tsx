/** Inline icon set — replaces the raster/SVGR icon imports. All inherit currentColor. */
type P = React.SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export const Mail = (p: P) => (
  <svg {...base} {...p}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
    <path d="m3 7 8.2 5.6a1.5 1.5 0 0 0 1.6 0L21 7" />
  </svg>
);

export const Doc = (p: P) => (
  <svg {...base} {...p}>
    <path d="M14 2.5H7A2.5 2.5 0 0 0 4.5 5v14A2.5 2.5 0 0 0 7 21.5h10a2.5 2.5 0 0 0 2.5-2.5V8z" />
    <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h4" />
  </svg>
);

export const Pin = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 21.5s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
    <circle cx="12" cy="10.5" r="2.6" />
  </svg>
);

export const Github = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M12 1.7a10.3 10.3 0 0 0-3.26 20.07c.52.1.71-.22.71-.5v-1.75c-2.87.62-3.48-1.38-3.48-1.38-.47-1.19-1.15-1.51-1.15-1.51-.94-.64.07-.63.07-.63 1.04.08 1.58 1.07 1.58 1.07.92 1.58 2.42 1.13 3.01.86.09-.67.36-1.13.66-1.39-2.29-.26-4.7-1.15-4.7-5.09 0-1.13.4-2.05 1.06-2.77-.11-.26-.46-1.3.1-2.72 0 0 .87-.28 2.84 1.06a9.8 9.8 0 0 1 5.18 0c1.97-1.34 2.84-1.06 2.84-1.06.56 1.42.21 2.46.1 2.72.66.72 1.06 1.64 1.06 2.77 0 3.95-2.42 4.82-4.72 5.08.37.32.7.95.7 1.92v2.85c0 .28.19.61.72.5A10.3 10.3 0 0 0 12 1.7Z" />
  </svg>
);

export const Linkedin = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM9.5 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.76-1.95C21.1 8.75 22 11.05 22 14.3V21h-4v-6c0-1.43-.03-3.27-2-3.27s-2.3 1.55-2.3 3.16V21h-4z" />
  </svg>
);

export const Arrow = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const ArrowUpRight = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export const Sun = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.5M12 19.5V22M4.2 4.2 6 6M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8" />
  </svg>
);

export const Moon = (p: P) => (
  <svg {...base} {...p}>
    <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2Z" />
  </svg>
);

export const Send = (p: P) => (
  <svg {...base} {...p}>
    <path d="M21.5 2.5 10.8 13.2M21.5 2.5l-6.8 19-3.9-8.3-8.3-3.9z" />
  </svg>
);

export const Phone = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6.5 3.5h-2A2 2 0 0 0 2.5 5.6C3 13.5 10.5 21 18.4 21.5a2 2 0 0 0 2.1-2v-2a1.5 1.5 0 0 0-1.2-1.5l-2.7-.5a1.5 1.5 0 0 0-1.5.7l-.8 1.3a13 13 0 0 1-5.3-5.3l1.3-.8a1.5 1.5 0 0 0 .7-1.5L10.5 7A1.5 1.5 0 0 0 9 5.8z" />
  </svg>
);

export const Code = (p: P) => (
  <svg {...base} {...p}>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" />
  </svg>
);

export const Brain = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 4.5a3 3 0 0 0-5.7-1.3A3 3 0 0 0 3.5 8a3 3 0 0 0 .8 4.9A3 3 0 0 0 6 18a3 3 0 0 0 6 .8zM12 4.5a3 3 0 0 1 5.7-1.3A3 3 0 0 1 20.5 8a3 3 0 0 1-.8 4.9A3 3 0 0 1 18 18a3 3 0 0 1-6 .8z" />
  </svg>
);

export const Chain = (p: P) => (
  <svg {...base} {...p}>
    <path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 1 0-5.7-5.7l-1.6 1.6" />
    <path d="M13.5 10.5a4 4 0 0 0-5.7 0L5 13.3a4 4 0 1 0 5.7 5.7l1.6-1.6" />
  </svg>
);

export const Pen = (p: P) => (
  <svg {...base} {...p}>
    <path d="m16.5 3.5 4 4L8 20H4v-4z" />
    <path d="m14 6 4 4" />
  </svg>
);

export const serviceIcons = { web: Code, ai: Brain, web3: Chain, design: Pen };
