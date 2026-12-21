// The two manga pages the arcs are laid out on. Corners are in percent of the
// page, and neighbours share them, so a slanted cut always lines up. Turning
// them into pixels leaves gaps between panels: wide ones between rows and
// narrow ones within a row, which is how a manga page tells you to read on.
export const PAGES = [
  {
    ratio: 1.66,
    panels: [
      { id: "east-blue", at: [[0, 0], [100, 0], [100, 21], [0, 27]], bleed: "lrt", label: { left: 5, bottom: 17 }, sfx: { right: 3, top: 1.4, width: 38 }, focus: "50% 10%" },
      { id: "alabasta", at: [[0, 27], [57, 23.58], [45, 52.8], [0, 51]], label: { left: 4, bottom: 12 }, sfx: { left: 1, top: 26.6, width: 20 }, focus: "50% 42%" },
      { id: "skypiea", at: [[57, 23.58], [100, 21], [100, 55], [45, 52.8]], bleed: "r", label: { right: 6, bottom: 6 }, sfx: { right: 0.6, top: 38, width: 25 }, focus: "50% 22%" },
      { id: "water7", at: [[0, 51], [43, 52.72], [55, 77.25], [0, 80]], bleed: "l", label: { left: 6, bottom: 9 }, sfx: { left: 1, top: 52.4, width: 20 }, focus: "46% 14%" },
      { id: "thriller-bark", at: [[43, 52.72], [100, 55], [100, 75], [55, 77.25]], label: { right: 3, bottom: 14 }, sfx: { right: 1.5, top: 55.6, width: 34 }, focus: "52% 50%" },
      { id: "summit-war", at: [[0, 80], [100, 75], [100, 100], [0, 100]], bleed: "lr", label: { left: 4, bottom: 9 }, sfx: { right: 2, top: 90.5, width: 36 }, focus: "50% 34%" },
    ],
  },
  {
    ratio: 1.66,
    panels: [
      { id: "fishman-island", at: [[0, 0], [42, 0], [50, 47], [0, 44]], bleed: "l", label: { left: 6, bottom: 9 }, sfx: { left: 1.5, top: 1.4, width: 27 }, focus: "66% 50%" },
      { id: "dressrosa", at: [[42, 0], [100, 0], [100, 21], [46.26, 25]], label: { right: 5, bottom: 22 }, sfx: { right: 1.5, top: 1.2, width: 29 }, focus: "50% 78%" },
      { id: "whole-cake", at: [[46.26, 25], [100, 21], [100, 50], [50, 47]], bleed: "r", label: { right: 6, bottom: 10 }, sfx: { right: 1.5, top: 23.4, width: 24 }, focus: "50% 46%" },
      { id: "wano", at: [[0, 44], [100, 50], [100, 70], [0, 74]], bleed: "lr", label: { left: 4, bottom: 16 }, sfx: { right: 5, top: 57, width: 31 }, focus: "46% 7%" },
      { id: "egghead", at: [[0, 74], [54, 71.84], [44, 100], [0, 100]], label: { left: 5, bottom: 6 }, sfx: { left: 1, top: 75, width: 20 }, focus: "50% 46%" },
      { id: "elbaf", at: [[54, 71.84], [100, 70], [100, 100], [44, 100]], bleed: "rb", label: { right: 6, bottom: 6 }, sfx: { right: 1.5, top: 70.6, width: 26 }, focus: "50% 40%" },
    ],
  },
];

const meet = ([p, u], [q, v]) => {
  const cross = u[0] * v[1] - u[1] * v[0];
  const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / cross;
  return [p[0] + u[0] * t, p[1] + u[1] * t];
};

// Moves every side of a clockwise shape inward by its own distance.
function inset(points, distances) {
  const sides = points.map((p, i) => {
    const q = points[(i + 1) % points.length];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const u = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
    return [[p[0] - u[1] * distances[i], p[1] + u[0] * distances[i]], u];
  });
  return sides.map((side, i) => meet(sides[(i + sides.length - 1) % sides.length], side));
}

const clip = (points, box) => `polygon(${points.map(([x, y]) => `${(x - box.x).toFixed(1)}px ${(y - box.y).toFixed(1)}px`).join(", ")})`;

// Pixel positions for one page that is `width` wide. `margin` is how far a
// panel marked to bleed runs past the page's edge.
export function layOut(page, width, margin) {
  const height = Math.round(width * page.ratio);
  const across = Math.max(3, width * 0.006);
  const between = Math.max(5, width * 0.0115);
  const border = Math.max(3, Math.min(5, width * 0.0085));

  const panels = page.panels.map((panel, index) => {
    const corners = panel.at.map(([x, y]) => [(x / 100) * width, (y / 100) * height]);
    const gaps = panel.at.map(([x, y], i) => {
      const [x1, y1] = panel.at[(i + 1) % panel.at.length];
      const edge = x === 0 && x1 === 0 ? "l" : x === 100 && x1 === 100 ? "r" : y === 0 && y1 === 0 ? "t" : y === 100 && y1 === 100 ? "b" : null;
      if (edge) return panel.bleed?.includes(edge) && edge !== "t" && edge !== "b" ? -margin - border : 0;
      return Math.abs(x1 - x) * width > Math.abs(y1 - y) * height ? between : across;
    });
    const outer = inset(corners, gaps);
    // Ruled by hand: each side of the border is a touch heavier or lighter.
    const inner = inset(outer, gaps.map((_, i) => border * (0.86 + (((index * 7 + i * 5) % 6) / 6) * 0.4)));
    const xs = outer.map(([x]) => x);
    const ys = outer.map(([, y]) => y);
    const box = { x: Math.min(...xs), y: Math.min(...ys) };
    return {
      ...panel,
      box: { left: box.x, top: box.y, width: Math.max(...xs) - box.x, height: Math.max(...ys) - box.y },
      outer: clip(outer, box),
      inner: clip(inner, box),
    };
  });
  return { height, panels };
}
