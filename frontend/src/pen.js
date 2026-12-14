// Pen-and-ink drawing helpers, drawn loose and by hand. Each returns SVG markup or path data as a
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

// Pen hatching for shading, referenced as url(#id): parallel strokes at an
// angle, with a second set across them when `cross` is set. The spacing
// shifts a little from line to line, the way hand-ruled hatching does.
export function shade(id, { w = 0.8, step = 3, angle = -35, cross = false } = {}) {
  const h = step * 3;
  const line = `stroke="${INK}" stroke-width="${w}" fill="none"`;
  const rows = [step * 0.5, step * 1.62, step * 2.4];
  let d = rows.map((y) => `M-1 ${f(y)}H${f(h + 1)}`).join("");
  if (cross) d += rows.map((x) => `M${f(x)} -1V${f(h + 1)}`).join("");
  return `<pattern id="${id}" width="${f(h)}" height="${f(h)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path d="${d}" ${line}/></pattern>`;
}

// A sky ruled by hand: rows of horizontal pen strokes, long and close at the
// top, breaking into shorter and sparser dashes toward the bottom.
export function skyLines(x0, x1, y0, y1, seed, { step = 3.4, reach = 1 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let y = y0 + step / 2; y < y1; y += step * (0.8 + r() * 0.4)) {
    const t = Math.min(1, (y - y0) / ((y1 - y0) * reach));
    let x = x0 - r() * 30;
    while (x < x1) {
      const len = (1 - t) * 110 * (0.3 + r()) + 5 + r() * 12;
      if (r() > t * 0.85) d += `M${f(x)} ${f(y + (r() - 0.5) * 0.9)}l${f(len)} ${f((r() - 0.5) * 1.4)}`;
      x += len + 2 + t * t * 50 * r() + r() * 5;
    }
  }
  return d;
}

// A quick pen stroke from one point to another, bowed a little and run past
// both ends, the way a hand-drawn border goes.
export function roughLine(x0, y0, x1, y1, r, { over = [1, 6], bow = 0.015, wob = 0.5 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const o0 = over[0] + r() * (over[1] - over[0]);
  const o1 = over[0] + r() * (over[1] - over[0]);
  const j = () => (r() * 2 - 1) * wob;
  const sx = x0 - ux * o0 - uy * j();
  const sy = y0 - uy * o0 + ux * j();
  const ex = x1 + ux * o1 - uy * j();
  const ey = y1 + uy * o1 + ux * j();
  const b = (r() * 2 - 1) * len * bow;
  const cx = (sx + ex) / 2 - uy * b;
  const cy = (sy + ey) / 2 + ux * b;
  return `M${f(sx)} ${f(sy)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;
}

// An ink splatter: a lumpy blot with a few arms, droplets flung out around
// it (the far ones drawn out into teardrops along the way they flew), and a
// scatter of fine specks. Returns path data to fill.
export function splatter(cx, cy, R, seed) {
  const r = rng(seed);
  const n = 12 + Math.floor(r() * 5);
  const arms = new Set([Math.floor(r() * n), Math.floor(r() * n), Math.floor(r() * n)]);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.3;
    const k = arms.has(i) ? 1.25 + r() * 0.5 : 0.7 + r() * 0.35;
    pts.push([cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  let d = `M${f(start[0])} ${f(start[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  d += "Z";

  const drops = 6 + Math.floor(r() * 6);
  for (let i = 0; i < drops; i++) {
    const a = r() * Math.PI * 2;
    const far = 1.35 + r() * 1.7;
    const size = R * (0.08 + r() * 0.2) * (1.4 - far / 3.2);
    const x = cx + Math.cos(a) * R * far;
    const y = cy + Math.sin(a) * R * far;
    const stretch = far > 2 ? 1.6 + r() * 0.8 : 1;
    const rx = size * stretch;
    const deg = (a * 180) / Math.PI;
    const dx = Math.cos(a) * rx;
    const dy = Math.sin(a) * rx;
    d += `M${f(x - dx)} ${f(y - dy)}A${f(rx)} ${f(size)} ${f(deg)} 1 0 ${f(x + dx)} ${f(y + dy)}A${f(rx)} ${f(size)} ${f(deg)} 1 0 ${f(x - dx)} ${f(y - dy)}Z`;
  }

  const specks = 6 + Math.floor(r() * 7);
  for (let i = 0; i < specks; i++) {
    const a = r() * Math.PI * 2;
    const far = 1.6 + r() * 1.9;
    const rr = 0.35 + r() * 0.55;
    const x = cx + Math.cos(a) * R * far;
    const y = cy + Math.sin(a) * R * far;
    d += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0Z`;
  }
  return d;
}

// Little "m" shaped seagulls.
export function gulls(list, width = 1.5) {
  const d = list.map(([x, y, k]) => `M${f(x)} ${f(y)}q${f(4 * k)} ${f(-5 * k)} ${f(8 * k)} 0q${f(4 * k)} ${f(-5 * k)} ${f(8 * k)} 0`).join("");
  return `<path d="${d}" stroke="${INK}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
