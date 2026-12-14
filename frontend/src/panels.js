import { f, rng, roughLine } from "./pen";

// Geometry for manga panels cut at angles. Points are [x, y] in pixels.

// The bounding box of a panel's corner points on the page, and the same
// points measured from that box's top left corner.
export function boxOf(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return {
    left,
    top,
    w: Math.max(...xs) - left,
    h: Math.max(...ys) - top,
    local: points.map(([x, y]) => [x - left, y - top]),
  };
}

// A paper (or ink) outline around lettering: the same shadow in 16
// directions, so the letters stay readable over busy artwork.
export function outline(width, color) {
  const out = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    out.push(`${(Math.cos(a) * width).toFixed(1)}px ${(Math.sin(a) * width).toFixed(1)}px 0 ${color}`);
  }
  return out.join(", ");
}

// Shapes for panels in the normal flow.
export const SHAPES = {
  // A button cut as a parallelogram.
  slant: (w, h) => [[10, 0], [w, 0], [w - 10, h], [0, h]],
  // Top edge rising to the right.
  topRise: (w, h) => [[0, Math.min(10, h / 4)], [w, 0], [w, h], [0, h]],
  // Bottom edge rising to the right.
  bottomRise: (w, h) => [[0, 0], [w, 0], [w, h - Math.min(18, h / 6)], [0, h]],
  // Both long edges tilted a little, opposite ways.
  tilted: (w, h) => [[0, 0], [w, 8], [w, h], [0, h - 8]],
};

// The panels of one row, side by side between `x0` and `x1`. Their tops and
// bottoms follow the lines `top(x)` and `bottom(x)`. Each divider is
// [x, slant]: the gutter starts at x along the top and ends `slant` pixels
// further right along the bottom, so neighbours keep an even gap.
export function rowPanels(x0, x1, top, bottom, dividers, gap = 8) {
  const panels = [];
  let lt = x0;
  let lb = x0;
  for (const [x, slant] of [...dividers, [x1, 0]]) {
    const end = x === x1;
    const rt = x;
    const rb = end ? x1 : x + slant;
    panels.push([[lt, top(lt)], [rt, top(rt)], [rb, bottom(rb)], [lb, bottom(lb)]]);
    lt = x + gap;
    lb = x + slant + gap;
  }
  return panels;
}


// The same seed for the same panel every time it's drawn.
function seedOf(points) {
  let h = 7;
  for (const [x, y] of points) h = (h * 31 + Math.round(x) * 17 + Math.round(y) * 13) >>> 0;
  return h;
}

// Every side of a panel as a run of points that wanders up to `amp` pixels
// off the straight line, a little at a time, like a hand pulling a pen along
// a ruler that isn't there. The corners stay where they are.
function shakyRuns(points, seed, amp, step = 22) {
  const r = rng(seed);
  return points.map(([x0, y0], i) => {
    const [x1, y1] = points[(i + 1) % points.length];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    const n = Math.max(1, Math.round(len / step));
    const run = [[x0, y0]];
    let o = 0;
    for (let k = 1; k < n; k++) {
      o = o * 0.55 + (r() * 2 - 1) * amp * 0.75;
      const t = k / n;
      run.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]);
    }
    return run;
  });
}

const pt = ([x, y]) => `${f(x)} ${f(y)}`;

// Which side of the panel a pair of point indexes names, and which way round.
function sideOf(n, [a, b]) {
  if (b === (a + 1) % n) return { side: a, reverse: false };
  if (a === (b + 1) % n) return { side: b, reverse: true };
  return null;
}

// A panel drawn by hand. Returns:
//  - clip: the cut, as points for clip-path, its sides a little shaky.
//  - ring: a closed path along the cut, for the keyboard focus frame.
//  - line: the frame, drawn on its own shaky line, so its width swells and
//    thins where the two lines drift apart. Only the sides in `edges`.
//  - strays: thin second (and sometimes third) strokes that drift off the
//    frame and run past the corners.
export function sketchPanel(points, edges) {
  const n = points.length;
  const seed = seedOf(points);
  const clipRuns = shakyRuns(points, seed, 1.1);
  const lineRuns = shakyRuns(points, seed + 1, 1.8);
  const sides = (edges ?? points.map((_, i) => [i, (i + 1) % n])).map((e) => sideOf(n, e)).filter(Boolean);

  const ring = `M${lineRuns.flat().map(pt).join("L")}Z`;
  let line = "";
  for (const { side } of sides) {
    line += `M${[...lineRuns[side], points[(side + 1) % n]].map(pt).join("L")}`;
  }

  // The middle of the panel, to know which way is in.
  const cx = points.reduce((sum, p) => sum + p[0], 0) / n;
  const cy = points.reduce((sum, p) => sum + p[1], 0) / n;
  const r = rng(seed + 2);
  let strays = "";
  for (const { side } of sides) {
    const [x0, y0] = points[side];
    const [x1, y1] = points[(side + 1) % n];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len;
    let ny = (x1 - x0) / len;
    if ((cx - x0) * nx + (cy - y0) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    // One end tucked under the frame, the other drifting a few pixels in.
    // About half the sides get a second, looser pass as well.
    const passes = r() < 0.5 ? 2 : 1;
    for (let k = 0; k < passes; k++) {
      const near = 2 + r() * 1.5;
      const far = 4.5 + r() * (k ? 7 : 4);
      const [i0, i1] = r() < 0.5 ? [near, far] : [far, near];
      strays += roughLine(x0 + nx * i0, y0 + ny * i0, x1 + nx * i1, y1 + ny * i1, r, { over: [6, 20], bow: k ? 0.012 : 0.006, wob: 0.4 });
    }
  }

  return { clip: clipRuns.flat(), ring, line, strays };
}
