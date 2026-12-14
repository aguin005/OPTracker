import { INK, PAPER, f, rng, roughLine } from "./pen";

// The hand-drawn finish for everything that isn't a cut panel: boxes,
// buttons, tiles and chips get borders drawn as quick pen strokes that bow a
// little and cross at the corners, and shading is pen hatching instead of
// screentone. All of it is made once at startup as small SVG images and
// handed to index.css as custom properties (--sk-*).
//
// The boxes are used as border-image with a slice of 16 and a width of 12px,
// so one unit of the 48 x 48 drawing is 0.75px on screen. The middle of each
// side stretches to the length of the box, which turns a slight bow into a
// long, loose curve. The line sits 5.5 units in from the edge of the image,
// which index.css lines up with the box's own edge through a 4px outset.

const S = 48;
const EDGE = 5.5;

const svgUrl = (body, w = S, h = S, extra = "") =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${body}</svg>`
  )}")`;

const pen = (d, color, width, more = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;

// The four sides of a box `inset` units in, as [x0, y0, x1, y1].
function sides(inset) {
  const lo = inset;
  const hi = S - inset;
  return [
    [lo, lo, hi, lo],
    [hi, lo, hi, hi],
    [hi, hi, lo, hi],
    [lo, hi, lo, lo],
  ];
}

// A box drawn twice over: a firm stroke, then a lighter one that wanders off
// it, and on some sides a third, looser still. `double` adds a second box
// inside, for warnings.
function box(seed, { color = INK, width = 3.2, thin = 1.5, double = false } = {}) {
  const r = rng(seed);
  let firm = "";
  let loose = "";
  for (const [x0, y0, x1, y1] of sides(EDGE)) firm += roughLine(x0, y0, x1, y1, r, { over: [0.5, 4], bow: 0.03, wob: 0.4 });
  for (const [x0, y0, x1, y1] of sides(EDGE)) loose += roughLine(x0, y0, x1, y1, r, { over: [1, 5], bow: 0.06, wob: 1.8 });
  for (const [x0, y0, x1, y1] of sides(EDGE)) {
    if (r() < 0.5) loose += roughLine(x0, y0, x1, y1, r, { over: [0, 4.5], bow: 0.08, wob: 2.3 });
  }
  if (double) {
    for (const [x0, y0, x1, y1] of sides(EDGE + 4.6)) firm += roughLine(x0, y0, x1, y1, r, { over: [0.5, 3], bow: 0.03, wob: 0.4 });
  }
  return svgUrl(pen(firm, color, width) + pen(loose, color, thin));
}

// A dashed box, for things that aren't there yet. The sides run dead
// straight through the middle of the image and the dashes repeat every 8
// units, so index.css can repeat that middle with `round` instead of
// stretching the dashes out.
function dashedBox(seed, { color = INK, width = 2.8 } = {}) {
  const r = rng(seed);
  let d = "";
  for (const [x0, y0, x1, y1] of sides(EDGE)) {
    const j = (r() * 2 - 1) * 0.5;
    const horizontal = y0 === y1;
    const o0 = 0.5 + r() * 3;
    const o1 = 0.5 + r() * 3;
    const ux = Math.sign(x1 - x0);
    const uy = Math.sign(y1 - y0);
    d += horizontal
      ? `M${f(x0 - ux * o0)} ${f(y0 + j)}H${f(x1 + ux * o1)}`
      : `M${f(x0 + j)} ${f(y0 - uy * o0)}V${f(y1 + uy * o1)}`;
  }
  return svgUrl(pen(d, color, width, ` stroke-dasharray="4.4 3.6"`));
}

// Diagonal hatching that tiles without a seam: each line meets itself again
// on the next tile. The gaps between lines are a little uneven.
function hatchTile(color = INK, width = 0.9) {
  let d = "";
  for (const c of [1.4, 5.3, 8.9]) d += `M${c} 0L${f(c - 12)} 12M${f(c + 12)} 0L${c} 12`;
  return svgUrl(pen(d, color, width), 12, 12);
}

// Open sea for the chart: little arches scattered by hand, different sizes
// and spacing, on a tile big enough that the repeat doesn't show. None of
// them crosses the tile's edge.
function seaTile() {
  const r = rng(73);
  let d = "";
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      if (r() < 0.12) continue;
      const len = 6 + r() * 7;
      const x = 4 + col * 50 + r() * (40 - len);
      const y = 8 + row * 16 + (r() - 0.5) * 6;
      d += `M${f(x)} ${f(y)}q${f(len / 2)} ${f(-(2 + r() * 1.6))} ${f(len)} ${f((r() - 0.5) * 1.2)}`;
    }
  }
  return svgUrl(pen(d, INK, 1.1, ` stroke-opacity=".45"`), 150, 96);
}

// One dash of a route drawn in pen, tiled along it.
const dashX = () => svgUrl(pen("M1.5 2.1L7.6 1.1", INK, 1.9), 11, 3);
const dashY = () => svgUrl(pen("M1.1 1.5L1.9 7.6", INK, 1.9), 3, 11);

// A shelf plank: a rough inked bar near the bottom of each row of books,
// stretched to the width of the case.
function plank() {
  const r = rng(41);
  const top = [];
  const bottom = [];
  for (let x = 0; x <= 400; x += 25) {
    top.push(`${x} ${f(110 + (r() * 2 - 1) * 0.6)}`);
    bottom.push(`${x} ${f(114 + (r() * 2 - 1) * 0.6)}`);
  }
  const body = `<path d="M${top.join("L")}L${bottom.reverse().join("L")}Z" fill="${INK}"/>`;
  return svgUrl(body, 400, 120, ` preserveAspectRatio="none"`);
}

// A wobble for the drawings: every line nudged this way and that, so nothing
// looks ruled. #ink-wobble drifts lines by about a pixel in long, smooth
// swings, for the big illustrations, whose pen lines already swell and taper
// and would fray with more; #ink-wobble-fine moves small icons about 1px.
// index.css applies them with `filter: url(#...)`.
const wobble = (id, freq, scale, seed, octaves = 2) => `<filter id="${id}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="${seed}" result="noise"/>
<feDisplacementMap in="SourceGraphic" in2="noise" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
</filter>`;
const WOBBLE = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden">
${wobble("ink-wobble", 0.03, 2.6, 5, 1)}${wobble("ink-wobble-fine", 0.05, 2.4, 9)}</svg>`;

export function installSketch(root = document.documentElement) {
  const vars = {
    "--sk-box": box(3),
    "--sk-box-2": box(8),
    "--sk-box-3": box(13),
    "--sk-box-thin": box(21, { width: 2.4, thin: 1.2 }),
    "--sk-box-thin-2": box(26, { width: 2.4, thin: 1.2 }),
    "--sk-box-thin-3": box(31, { width: 2.4, thin: 1.2 }),
    "--sk-box-bold": box(37, { width: 4.4, thin: 1.6 }),
    "--sk-box-double": box(44, { width: 3, thin: 1.2, double: true }),
    "--sk-box-paper": box(51, { color: PAPER }),
    "--sk-box-paper-thin": box(56, { color: PAPER, width: 2.4, thin: 1.2 }),
    "--sk-dash": dashedBox(61),
    "--sk-hatch": hatchTile(),
    "--sk-hatch-light": hatchTile(PAPER, 1),
    "--sk-dash-x": dashX(),
    "--sk-dash-y": dashY(),
    "--sk-plank": plank(),
    "--sk-sea": seaTile(),
  };
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);

  if (!document.getElementById("ink-wobble")) document.body.insertAdjacentHTML("afterbegin", WOBBLE);
}
