/**
 * What gets printed on each project's cloth. Projects with an interface carry a
 * screenshot. Backend projects have nothing to photograph, so each gets a block-print
 * repeat drawn from what the system does.
 */
export type PrintKind = "shot" | "relay" | "eye" | "ledger";

const PAPER = "#fff6e4";

export function printCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = 1400;
  c.height = Math.round((1400 * h) / w);
  const g = c.getContext("2d")!;
  return { c, g, u: 1400 / w }; // u: px per world unit
}

export function drawShot(g: CanvasRenderingContext2D, u: number, w: number, h: number, img: HTMLImageElement) {
  const m = 0.62 * u;
  const bw = w * u - m * 2;
  const bh = h * u - m * 2;
  // cover-crop, anchored to the top of the page where the design is
  const s = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
  const sw = bw / s;
  const sh = bh / s;
  g.drawImage(img, (img.naturalWidth - sw) / 2, 0, sw, sh, m, m, bw, bh);
}

type G = CanvasRenderingContext2D;

/** trigger, action, action: events moving down a line */
function relay(g: G, s: number) {
  g.lineWidth = s * 0.07;
  g.beginPath();
  g.moveTo(-s * 0.5, 0);
  g.lineTo(s * 1.5, 0);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, s * 0.27, 0, 7);
  g.fill();
  const hole = (r: number) => {
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
    g.globalCompositeOperation = "source-over";
  };
  hole(s * 0.12);
  g.fillRect(s * 0.42, -s * 0.21, s * 0.36, s * 0.42);
  g.beginPath();
  g.moveTo(s * 0.98, -s * 0.27);
  g.lineTo(s * 1.32, 0);
  g.lineTo(s * 0.98, s * 0.27);
  g.fill();
}

function eye(g: G, s: number) {
  g.lineWidth = s * 0.055;
  for (const k of [1, 0.78]) {
    g.beginPath();
    g.moveTo(-s * 0.62 * k, 0);
    g.quadraticCurveTo(0, -s * 0.62 * k, s * 0.62 * k, 0);
    g.quadraticCurveTo(0, s * 0.62 * k, -s * 0.62 * k, 0);
    g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, s * 0.17, 0, 7);
  g.fill();
  for (let i = -3; i <= 3; i++) {
    const a = -Math.PI / 2 + i * 0.27;
    g.beginPath();
    g.moveTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42 + s * 0.03);
    g.lineTo(Math.cos(a) * s * 0.56, Math.sin(a) * s * 0.56 + s * 0.03);
    g.stroke();
  }
}

/** a coin, and tallies either side that always balance */
function ledger(g: G, s: number) {
  g.lineWidth = s * 0.06;
  g.beginPath();
  g.arc(0, 0, s * 0.3, 0, 7);
  g.fill();
  g.globalCompositeOperation = "destination-out";
  g.fillRect(-s * 0.09, -s * 0.09, s * 0.18, s * 0.18);
  g.globalCompositeOperation = "source-over";
  g.beginPath();
  g.arc(0, 0, s * 0.39, 0, 7);
  g.stroke();
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(side * s * (0.52 + i * 0.1), -s * 0.22);
      g.lineTo(side * s * (0.52 + i * 0.1), s * 0.22);
      g.stroke();
    }
}

export function drawBlock(g: G, u: number, w: number, h: number, kind: Exclude<PrintKind, "shot">) {
  const W = w * u;
  const H = h * u;
  const m = 0.36 * u; // run right up to the woven border
  g.save();
  g.beginPath();
  g.rect(m, m, W - m * 2, H - m * 2);
  g.clip();
  g.fillStyle = g.strokeStyle = PAPER;
  g.lineCap = "round";
  const spec = {
    relay: { s: 0.92, dx: 2, dy: 0.86, fn: relay },
    eye: { s: 1.05, dx: 1.42, dy: 0.62, fn: eye },
    ledger: { s: 0.94, dx: 1.9, dy: 0.98, fn: ledger },
  }[kind];
  const s = spec.s * u;
  let row = 0;
  for (let y = m + s * 0.5; y < H + s; y += spec.dy * s, row++)
    for (let x = m + (row % 2 ? spec.dx * s * 0.5 : 0); x < W + s * 2; x += spec.dx * s) {
      g.save();
      g.translate(x, y);
      // hand-stamped: no two impressions land quite straight
      g.rotate(Math.sin(x * 12.9 + y * 4.1) * 0.025);
      g.globalAlpha = 0.86 + 0.14 * Math.sin(x * 3.3 + y);
      spec.fn(g, s);
      g.restore();
    }
  g.restore();
}
