// Pen-and-ink drawing helpers. Each returns SVG markup or path data as a
// string, built from a seeded random generator so the same drawing comes out
// every time. artwork.js puts them together into the page's illustrations.

export const INK = "#111111";
export const PAPER = "#FAFAF7";

// A small, fast, seeded random number generator (0 to 1).
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Rounds to one decimal place, to keep the markup short.
export const f = (n) => (Math.round(n * 10) / 10).toString();

// A spiral curl, winding inward from radius r.
export function curl(cx, cy, r, a0, turns, dir = 1, steps = 28) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = a0 + dir * t * turns * Math.PI * 2;
    const rr = r * (1 - 0.82 * t);
    d += (i ? "L" : "M") + f(cx + Math.cos(a) * rr) + " " + f(cy + Math.sin(a) * rr);
  }
  return d;
}

// A cloud drawn the manga way: the outline of all its lobes together (ink
// disks with slightly smaller paper disks on top), then a curling line inside
// the lobes marked "l" or "r".
export function cloud(lobes, { sw = 1.6 } = {}) {
  let out = "";
  for (const [cx, cy, r] of lobes) out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + sw / 2)}" fill="${INK}"/>`;
  for (const [cx, cy, r] of lobes) out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r - sw / 2)}" fill="${PAPER}"/>`;
  for (const [cx, cy, r, c] of lobes) {
    if (!c) continue;
    const a0 = c === "r" ? -1.9 : -2.9;
    const a1 = c === "r" ? -0.5 : -1.3;
    const rr = r * 0.92;
    const sx = cx + Math.cos(a0) * rr;
    const sy = cy + Math.sin(a0) * rr;
    const ex = cx + Math.cos(a1) * rr;
    const ey = cy + Math.sin(a1) * rr;
    const line = `fill="none" stroke="${INK}" stroke-width="${f(sw * 0.85)}" stroke-linecap="round"`;
    out += `<path d="M${f(sx)} ${f(sy)}A${f(rr)} ${f(rr)} 0 0 1 ${f(ex)} ${f(ey)}" ${line}/>`;
    const tang = a1 + Math.PI / 2;
    const ccx = ex + Math.cos(tang) * r * 0.16 - Math.cos(a1) * r * 0.16;
    const ccy = ey + Math.sin(tang) * r * 0.16 - Math.sin(a1) * r * 0.16;
    out += `<path d="${curl(ccx, ccy, r * 0.2, a1, 0.85, 1, 20)}" ${line}/>`;
  }
  return out;
}

// Rows of small arches for open sea, spaced wider and drawn longer as they
// come toward you.
export function seaRows(x0, x1, yTop, yBot, seed, { g1 = 1.6, g2 = 0.16 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; ; i++) {
    const y = yTop + 3 + g1 * i + g2 * i * i;
    if (y > yBot) break;
    const len0 = 5 + i * 1.2;
    let x = x0 - r() * len0 * 2;
    while (x < x1) {
      const len = len0 * (0.7 + r() * 0.6);
      const amp = 0.8 + i * 0.09;
      d += `M${f(x)} ${f(y + (r() - 0.5) * 1.2)}q${f(len / 2)} ${f(-amp)} ${f(len)} 0`;
      x += len + 3 + i * 0.7 + r() * (8 + i * 0.5);
    }
  }
  return d;
}

// Parallel hatching lines filling a box, meant to be clipped to a shape.
export function hatch(x0, y0, x1, y1, step, angleDeg) {
  const a = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const diag = Math.hypot(x1 - x0, y1 - y0);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  let d = "";
  for (let s = -diag / 2; s <= diag / 2; s += step) {
    const px = cx - dy * s;
    const py = cy + dx * s;
    d += `M${f(px - dx * diag)} ${f(py - dy * diag)}L${f(px + dx * diag)} ${f(py + dy * diag)}`;
  }
  return d;
}

// Focus lines: thin wedges closing in from far away toward an ellipse.
export function focusLines(cx, cy, rx, ry, count, seed, reach = 900, wMin = 0.003, wVar = 0.012) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.04;
    const k = 1 + r() * 0.35;
    const w = wMin + r() * wVar;
    const x0 = cx + Math.cos(a) * rx * k;
    const y0 = cy + Math.sin(a) * ry * k;
    d += `M${f(x0)} ${f(y0)}L${f(cx + Math.cos(a - w) * reach)} ${f(cy + Math.sin(a - w) * reach)}L${f(cx + Math.cos(a + w) * reach)} ${f(cy + Math.sin(a + w) * reach)}Z`;
  }
  return d;
}

// Speed lines: horizontal wedges thickening toward the right edge.
export function speedLines(x0, x1, y0, y1, count, seed) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const y = y0 + r() * (y1 - y0);
    const th = 0.6 + r() * 2.2;
    const start = x0 + r() * (x1 - x0) * 0.5;
    d += `M${f(start)} ${f(y)}L${f(x1)} ${f(y - th / 2)}L${f(x1)} ${f(y + th / 2)}Z`;
  }
  return d;
}

// A spiky burst balloon.
export function burst(cx, cy, rx, ry, spikes, seed, depth = 0.22) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 === 0 ? 1 + r() * 0.12 : 1 - depth - r() * 0.08;
    d += (i ? "L" : "M") + f(cx + Math.cos(a) * rx * k) + " " + f(cy + Math.sin(a) * ry * k);
  }
  return d + "Z";
}

// Scattered dots, for sand and spray.
export function stipple(x0, y0, x1, y1, n, seed, rMax = 0.9) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const rr = 0.4 + r() * rMax;
    d += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`;
  }
  return d;
}

// A screentone pattern of dots on a 45 degree grid, referenced as url(#id).
export function tone(id, r = 0.9, step = 4.2) {
  return `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${step / 2}" cy="${step / 2}" r="${r}" fill="${INK}"/></pattern>`;
}

// Little "m" shaped seagulls.
export function gulls(list, width = 1.5) {
  const d = list.map(([x, y, k]) => `M${f(x)} ${f(y)}q${f(4 * k)} ${f(-5 * k)} ${f(8 * k)} 0q${f(4 * k)} ${f(-5 * k)} ${f(8 * k)} 0`).join("");
  return `<path d="${d}" stroke="${INK}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
