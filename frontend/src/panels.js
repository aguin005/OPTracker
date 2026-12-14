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

