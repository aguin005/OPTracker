// Hand-made shapes shared by the artwork and the effects. Everything uneven
// is worked out from a fixed pseudo-random sequence, so it looks the same on
// every visit instead of reshuffling on each render.

function noise(i, seed = 1) {
  return Math.abs(Math.sin((i + 1) * 12.9898 * seed + seed * 78.233) * 43758.5453) % 1;
}

// A jagged manga impact burst as an SVG path in a 100x100 box. `inner` is how
// deep the notches between spikes cut, as a share of the radius.
export function burstPath(spikes = 14, inner = 0.62, seed = 1) {
  const points = [];
  for (let i = 0; i < spikes * 2; i++) {
    const wobble = noise(i, seed);
    const radius = i % 2 === 0 ? 46 + wobble * 4 : 46 * inner * (0.85 + wobble * 0.3);
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    points.push(`${(50 + Math.cos(angle) * radius).toFixed(1)} ${(50 + Math.sin(angle) * radius).toFixed(1)}`);
  }
  return `M${points.join(" L")} Z`;
}

// Ragged paper edges as a CSS clip-path. `depth` is how far the tears reach
// in, in percent of the width and height.
export function tornEdge(seed = 1, depth = 1.8, steps = 22) {
  const jag = (i) => noise(i, seed) * depth;
  const pct = (n) => `${n.toFixed(2)}%`;
  const points = [];
  for (let i = 0; i <= steps; i++) points.push(`${pct((i / steps) * 100)} ${pct(jag(i))}`);
  for (let i = 1; i <= steps; i++) points.push(`${pct(100 - jag(i + 40))} ${pct((i / steps) * 100)}`);
  for (let i = 1; i <= steps; i++) points.push(`${pct(100 - (i / steps) * 100)} ${pct(100 - jag(i + 80))}`);
  for (let i = 1; i < steps; i++) points.push(`${pct(jag(i + 120))} ${pct(100 - (i / steps) * 100)}`);
  return `polygon(${points.join(", ")})`;
}

// A slightly crooked four-sided panel, like a manga panel ruled by hand.
// Each corner is pulled in by up to `skew` percent.
export function crookedPanel(seed = 1, skew = 1.6) {
  const near = (i) => `${(noise(i, seed) * skew).toFixed(2)}%`;
  const far = (i) => `${(100 - noise(i, seed) * skew).toFixed(2)}%`;
  return `polygon(${near(0)} ${near(1)}, ${far(2)} ${near(3)}, ${far(4)} ${far(5)}, ${near(6)} ${far(7)})`;
}

// A strip with a torn top edge and a straight bottom, as a clip-path, for
// paper laid over the sea at the bottom of the splash. `depth` is how far
// down the tears reach, in percent of the strip's height.
export function tornStrip(seed = 1, steps = 56, depth = 75) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    points.push(`${((i / steps) * 100).toFixed(2)}% ${(noise(i, seed) * depth).toFixed(1)}%`);
  }
  points.push("100% 100%", "0% 100%");
  return `polygon(${points.join(", ")})`;
}
