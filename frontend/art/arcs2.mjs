// The second half of the voyage: Fish-Man Island to Elbaf.
import { C, INK, PAPER, arch, deg, foam, gull, noise1, page, swells, tower, wave } from "./arcs.mjs";
import { lerp, poly, rng } from "./ink.mjs";
import { mirror } from "./parts.mjs";

// -------------------------------------------------------- 7 Fish-Man Island

export function whale(a) {
  a.shape("M-262 -20 C-300 -46 -330 -100 -392 -112 C-404 -82 -380 -44 -350 -22 C-392 -8 -420 26 -414 58 C-362 58 -316 20 -270 6 Z", { c: "#3C5F8F", s: "#23406B", sh: [4, 16], w: 7.5 });
  const body = "M262 -24 C270 -104 204 -150 88 -154 C-52 -158 -156 -112 -236 -46 C-262 -26 -286 -18 -300 -14 C-286 6 -262 14 -240 24 C-170 78 -90 122 24 128 C140 132 246 110 262 40 Q268 8 262 -24 Z";
  a.shape(body, {
    c: "#3C5F8F", s: "#23406B", sh: [10, 44], w: 9, h: { sh: [8, 40], a: 66, g: 10, w: 3.6, r: 0.5 },
    inner: (g) => {
      g.fill("M270 30 C200 56 130 56 70 46 C-20 40 -120 52 -250 16 C-170 90 -90 140 24 146 C160 146 280 120 270 30 Z", ["#E6EEF5", PAPER]);
      let d = "";
      for (let i = 0; i < 8; i++) d += `M${214 - i * 10} ${58 + i * 9}C${120 - i * 12} ${66 + i * 11} ${20 - i * 10} ${58 + i * 11} ${-110 + i * 6} ${54 + i * 8}`;
      g.line(d, 3.8, { ends: 0.1 });
      g.line("M150 -140 L196 -84 M176 -136 L140 -92 M206 -120 L168 -66 M60 -110 L92 -84 M88 -116 L66 -84", 5, { c: [PAPER, INK], ends: 0.05 });
    },
  });
  a.line("M264 26 C200 54 130 52 72 40 Q52 34 46 20", 6.5, { ends: 0.2 });
  a.shape("M100 -14 a19 17 0 1 0 .1 0 Z", { c: PAPER, w: 5 });
  a.fill("M104 -8 a11 11 0 1 0 .1 0 Z", INK);
  a.fill("M100 -5 a4 4 0 1 0 .1 0 Z", PAPER);
  a.line("M74 -22 Q100 -36 126 -20", 6, { ends: 0.2 });
  a.shape("M-14 74 C-30 120 -76 170 -122 180 C-128 138 -92 84 -50 60 Z", { c: "#3C5F8F", s: "#23406B", sh: [-2, 14], w: 7 });
  a.line("M-40 86 C-56 116 -78 146 -104 164", 3.6, { ends: 0.1 });
}

// A little caravel from the side, for bubbles and distant water.
export function sideShip(a, { sail = C.sail, stripe = C.red } = {}) {
  a.line("M0 -150 V20 M-62 -96 V10 M62 -104 V10", 6, { ends: 0.6 });
  a.shape("M2 -152 q26 -14 50 -2 q-6 12 2 22 q-26 -10 -52 4 z", { c: INK, w: 3 });
  a.shape("M-46 -118 Q8 -128 52 -114 Q66 -70 48 -26 Q0 -42 -44 -24 Q-26 -70 -46 -118 Z", { c: sail, s: C.sailShade, sh: [14, 6], w: 5.5, inner: (g) => g.fill("M-60 -92 Q10 -104 70 -90 V-68 Q10 -80 -60 -66 Z", [stripe, INK]) });
  a.shape("M-96 -92 Q-72 -98 -56 -90 Q-48 -58 -58 -24 Q-78 -34 -98 -22 Q-86 -58 -96 -92 Z", { c: sail, s: C.sailShade, sh: [8, 4], w: 5 });
  a.shape("M56 -98 L62 -16 Q92 -18 112 -34 Q90 -70 56 -98 Z", { c: sail, s: C.sailShade, sh: [8, 4], w: 5 });
  a.shape("M-118 -26 L-96 -20 Q0 6 92 -8 L134 -22 Q126 46 70 54 H-66 Q-114 40 -118 -26 Z", { c: C.wood, s: C.woodShade, sh: [10, 20], w: 6.5 });
  a.line("M-110 -2 Q0 26 126 0 M-100 22 Q0 44 112 22", 3.6, { ends: 0.3 });
  a.fill("M-60 24 a6 6 0 1 0 .1 0 Z M-20 28 a6 6 0 1 0 .1 0 Z M20 28 a6 6 0 1 0 .1 0 Z M60 24 a6 6 0 1 0 .1 0 Z", INK);
}

const fish = (a, x, y, s, c) => a.group(`translate(${x} ${y}) scale(${s})`, (g) => {
  g.shape("M34 0 C16 -20 -12 -18 -28 -2 L-50 -16 L-44 2 L-50 18 L-28 4 C-12 20 16 20 34 0 Z", { c, w: 5 });
  g.fill("M18 -6 a4 4 0 1 0 .1 0 Z", INK);
});

const coral = (a, x, y, s, flip, c, sh) => a.group(`translate(${x} ${y}) scale(${s * flip} ${s})`, (g) =>
  g.shape("M-34 40 C-30 0 -50 -20 -78 -40 C-96 -54 -86 -82 -66 -72 C-60 -92 -34 -84 -38 -62 C-34 -48 -26 -42 -18 -40 C-26 -80 -26 -120 -40 -150 C-50 -176 -16 -186 -10 -160 C2 -186 30 -168 16 -142 C10 -110 10 -84 14 -58 C28 -72 34 -92 36 -110 C38 -134 66 -128 62 -106 C86 -108 86 -78 64 -72 C52 -44 36 -20 36 40 Z", { c, s: sh, sh: [14, 6], w: 7 }));

export function fishman(color) {
  const a = page(color, ["#1286B8", PAPER]);
  a.fill("M0 0 H800 V300 Q560 260 400 296 T0 280 Z", ["#2AA6CF", PAPER]);
  // Shafts of light from the surface.
  a.fill("M120 -10 H210 L70 470 H-60 Z M330 -10 H380 L330 470 H230 Z M520 -10 H640 L700 470 H520 Z M700 -10 H740 L820 330 V470 Z", ["#7FD3E6", "none"]);
  if (!color) {
    a.hatch("M0 0 H120 L-60 470 H0 Z M210 0 H330 L230 470 H70 Z M380 0 H520 V470 H330 Z M640 0 H700 L800 400 V470 H700 Z", { all: true, a: 0, g: 13, w: 3.4, seed: 3 });
  }
  a.fill("M0 430 Q200 400 420 432 T800 420 V640 H0 Z", ["#0B5C93", INK]);
  a.group("translate(420 236) rotate(-7) scale(1.04)", whale);
  for (const [x, y, s] of [[96, 120, 0.7], [150, 84, 0.55], [60, 178, 0.5], [180, 140, 0.45]]) fish(a, x, y, s, "#FFC93C");
  // A ship in a bubble, on its way down.
  a.shape("M556 366 a114 114 0 1 0 .1 0 Z", { c: ["#8FDCEB", PAPER], w: 0 });
  a.group("translate(548 500) rotate(6) scale(.72)", (g) => sideShip(g));
  a.line("M556 366 a114 114 0 1 0 .1 0 Z", 8, { c: [PAPER, INK] });
  if (color) a.line("M556 360 a120 120 0 1 0 .1 0 Z", 4, { c: INK });
  a.line("M474 440 C484 412 506 394 530 388 M466 470 q-2 -8 2 -16", 9, { c: [PAPER, INK], ends: 0.1 });
  const r = rng(6);
  let ring = "";
  for (let i = 0; i < 16; i++) {
    const x = 300 + r() * 420;
    const y = 330 + r() * 270;
    if (Math.hypot(x - 556, y - 480) < 140 || y < 360) continue;
    const s = 4 + r() * 10;
    ring += `M${x} ${y - s}a${s} ${s} 0 1 0 .1 0Z`;
  }
  a.line(ring, 3.6, { c: PAPER });
  a.fill("M-20 640 V590 Q120 566 260 596 T560 606 T820 586 V640 Z", ["#0A3F70", INK]);
  coral(a, 92, 610, 1.15, 1, C.pink, C.pinkShade);
  coral(a, 214, 624, 0.66, -1, "#F08A2C", "#B8541A");
  coral(a, 738, 620, 1.0, -1, C.red, C.redShade);
  return a;
}

// ------------------------------------------------------------- 8 Dressrosa

export function colosseum(a) {
  const rx = 226;
  const ry = 62;
  const stone = { c: C.woodPale, s: C.wood };
  const ring = (y, k) => `M${-rx * k} ${y} A${rx * k} ${ry * k} 0 0 0 ${rx * k} ${y}`;
  // Far wall and the seats inside.
  a.shape(`M${-rx} -70 A${rx} ${ry} 0 0 1 ${rx} -70 A${rx} ${ry} 0 0 1 ${-rx} -70 Z`, { ...stone, sh: [0, 0], w: 7, h: false });
  a.fill(`M${-rx * 0.88} -66 A${rx * 0.88} ${ry * 0.8} 0 0 1 ${rx * 0.88} -66 A${rx * 0.88} ${ry * 0.8} 0 0 1 ${-rx * 0.88} -66 Z`, INK);
  a.line(`M${-rx * 0.8} -72 A${rx * 0.8} ${ry * 0.62} 0 0 1 ${rx * 0.8} -72 M${-rx * 0.7} -80 A${rx * 0.7} ${ry * 0.42} 0 0 1 ${rx * 0.7} -80`, 4, { c: [C.woodPale, PAPER], ends: 0.4 });
  const wall = `M${-rx} -70 A${rx} ${ry} 0 0 0 ${rx} -70 L${rx * 1.04} 120 A${rx * 1.04} ${ry} 0 0 1 ${-rx * 1.04} 120 Z`;
  a.shape(wall, {
    ...stone, sh: [60, 0], w: 8.5, h: { sh: [70, 0], a: 86, g: 10, w: 3.4, r: 0.5 },
    inner: (g) => {
      for (let tier = 0; tier < 3; tier++) {
        const y0 = -42 + tier * 62;
        for (let i = -7; i <= 7; i++) {
          const th = i * 11.4 * deg;
          const x = Math.sin(th) * rx * 1.01;
          const w = 28 * Math.cos(th);
          const y = y0 + Math.cos(th) * ry + 34;
          g.fill(arch(x, y, Math.max(5, w), 46), INK);
          if (tier) g.line(`M${x - w * 0.72} ${y + 4}h${w * 1.44}`, 3, { ends: 0.5 });
        }
        g.line(`M${-rx * 1.03} ${y0 - 18} A${rx * 1.03} ${ry} 0 0 0 ${rx * 1.03} ${y0 - 18}`, 5.5, { ends: 0.8 });
      }
    },
  });
  a.line(ring(-70, 0.93), 4, { ends: 0.4 });
  for (const th of [-62, -34, 0, 34, 62]) {
    const x = Math.sin(th * deg) * rx;
    const y = -70 + Math.cos(th * deg) * ry;
    a.shape(`M${x - 4} ${y} V${y - 66} H${x + 4} V${y} Z`, { c: C.cream, w: 4, h: false });
    a.shape(`M${x} ${y - 64} q20 -10 40 0 q-6 10 2 22 q-20 -8 -42 2 Z`, { c: C.red, s: C.redShade, sh: [6, 6], w: 4.5, h: false });
  }
}

export function sunflower(a, x, y, s, rot = 0) {
  a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => {
    for (const [n, r0, L, off] of [[15, 48, 74, 0.2], [15, 46, 62, 0]]) {
      for (let i = 0; i < n; i++) {
        const t = (i + off) * (360 / n) + noise1(i, 4) * 7;
        g.group(`rotate(${t.toFixed(1)})`, (p) => p.shape(`M${r0} -13 C${r0 + L * 0.5} -26 ${r0 + L * 0.86} -12 ${r0 + L} 0 C${r0 + L * 0.86} 14 ${r0 + L * 0.5} 24 ${r0} 13 Z`, { c: off ? "#F5A81C" : C.straw, s: C.strawShade, sh: [0, 7], w: 4.5, h: false, inner: (q) => q.line(`M${r0 + 6} 0 H${r0 + L * 0.7}`, 3, { ends: 0.05 }) }));
      }
    }
    g.shape("M0 -56 a56 56 0 1 0 .1 0 Z", { c: ["#6B3413", INK], w: 6 });
    let seeds = "";
    for (let i = 0; i < 90; i++) {
      const q = i * 137.5 * deg;
      const d = 5.2 * Math.sqrt(i);
      seeds += `M${Math.cos(q) * d} ${Math.sin(q) * d - 2.2}a2.2 2.2 0 1 0 .1 0Z`;
    }
    g.fill(seeds, ["#E9A23A", PAPER]);
  });
}

const leafAt = (a, x, y, s, rot) => a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => g.shape("M0 0 C10 -40 50 -56 100 -44 C92 -6 50 20 0 0 Z", { c: C.leaf, s: C.leafShade, sh: [4, 14], w: 6, inner: (q) => q.line("M4 -2 C36 -22 62 -32 92 -40 M36 -20 l6 -22 M58 -30 l16 14", 3, { ends: 0.1 }) }));

export function dressrosa(color) {
  const a = page(color, "#F7A24B");
  a.fill("M0 0 H800 V190 Q560 160 380 190 T0 176 Z", "#EE7B45");
  a.fill("M0 0 H800 V90 Q560 60 380 92 T0 80 Z", "#D9556B");
  tower(a, 120, 430, 0.52, 8);
  tower(a, 700, 430, 0.5, 13, { flip: -1 });
  // The birdcage: strings falling from one point high over the city.
  let strings = "";
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const x = lerp(-150, 950, t);
    strings += `M400 -30 C${lerp(300, 500, t)} 40 ${x * 0.82 + 72} 150 ${x} 660`;
  }
  a.line(strings, 5, { c: [PAPER, INK], ends: 0.8 });
  a.shape("M-20 660 V476 L60 470 L70 440 L120 470 L170 452 L214 480 L600 480 L640 450 L700 476 L742 446 L820 478 V660 Z", { c: "#E9D3B2", s: C.creamShade, sh: [0, 20], w: 6.5 });
  for (const [x, y, w] of [[60, 470, 70], [160, 478, 64], [648, 474, 70], [744, 470, 72]]) a.shape(`M${x - w * 0.7} ${y} L${x} ${y - 44} L${x + w * 0.7} ${y} Z`, { c: C.red, s: C.redShade, sh: [14, 0], w: 6 });
  a.group("translate(404 380) scale(1.12)", colosseum);
  // Sunflowers in front.
  a.line("M150 520 C146 580 160 620 158 660 M330 566 C326 600 330 630 334 660 M664 536 C672 590 660 620 664 660", 17, { c: [C.leafShade, INK], ends: 0.8 });
  leafAt(a, 160, 620, 0.9, -8);
  leafAt(a, 658, 634, -0.9, 14);
  sunflower(a, 146, 500, 1.02, 8);
  sunflower(a, 660, 520, 0.84, -14);
  sunflower(a, 330, 588, 0.52, 20);
  return a;
}

// ------------------------------------------------------------ 9 Whole Cake

function strawberry(a, x, y, s, rot = 0) {
  a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => {
    g.shape("M0 34 C-22 24 -40 -6 -30 -24 C-20 -36 20 -36 30 -24 C40 -6 22 24 0 34 Z", { c: C.red, s: C.redShade, sh: [10, 6], w: 5.5 });
    g.fill("M-14 -10 l3 7 l-6 0 Z M4 -12 l3 7 l-6 0 Z M18 -8 l3 7 l-6 0 Z M-6 6 l3 7 l-6 0 Z M10 8 l3 7 l-6 0 Z", [C.straw, INK]);
    g.shape("M0 -26 L-28 -34 L-12 -40 L-10 -54 L0 -42 L12 -54 L12 -40 L28 -34 Z", { c: C.leaf, w: 4.5 });
  });
}

export function cake(a) {
  const tier = (y, rx, h, c, s, seed, windows) => {
    const ry = rx * 0.2;
    const side = `M${-rx} ${y} L${-rx * 1.02} ${y + h} A${rx * 1.02} ${ry} 0 0 0 ${rx * 1.02} ${y + h} L${rx} ${y} Z`;
    a.shape(side, {
      c, s, sh: [rx * 0.3, 0], w: 8, h: { sh: [rx * 0.34, 0], a: 88, g: 9, w: 3, r: 0.4 },
      inner: (g) => {
        g.fill(`M${-rx * 1.1} ${y + h * 0.56} A${rx * 1.1} ${ry} 0 0 0 ${rx * 1.1} ${y + h * 0.56} v13 A${rx * 1.1} ${ry} 0 0 1 ${-rx * 1.1} ${y + h * 0.56 + 13} Z`, [C.red, INK]);
        for (const t of windows) {
          const x = Math.sin(t * deg) * rx;
          g.fill(arch(x, y + h * 0.5 + Math.cos(t * deg) * ry + 26, 20 * Math.cos(t * deg) + 4, 40), INK);
        }
      },
    });
    // Icing: a lid with drips of different lengths.
    const r = rng(seed);
    const n = Math.round(rx / 11);
    let d = `M${-rx - 7} ${y} A${rx + 7} ${ry} 0 0 1 ${rx + 7} ${y}`;
    for (let i = 0; i < n; i++) {
      const t0 = 90 - (i / n) * 180;
      const t1 = 90 - ((i + 1) / n) * 180;
      const x1 = Math.sin(t1 * deg) * (rx + 7);
      const x0 = Math.sin(t0 * deg) * (rx + 7);
      const yb = y + Math.cos(((t0 + t1) / 2) * deg) * ry;
      const L = 14 + r() * 30;
      const y1 = y + Math.cos(t1 * deg) * ry + 8;
      const m = (x0 + x1) / 2;
      const w = (x0 - x1) * 0.42;
      d += ` C${m + w} ${yb + 10} ${m + w} ${yb + L + 8} ${m} ${yb + L + 8} C${m - w} ${yb + L + 8} ${m - w} ${yb + 12} ${x1} ${y1}`;
    }
    a.shape(`${d} Z`, { c: PAPER, s: "#F3D3DE", sh: [8, 12], w: 7, h: false, corner: 1.2 });
  };
  const cone = (x, y, s, c, cs) => a.group(`translate(${x} ${y}) scale(${s})`, (g) => {
    g.shape("M-24 0 L-20 -78 H20 L24 0 Z", { c: C.cream, s: C.creamShade, sh: [14, 0], w: 6 });
    g.fill(arch(0, -22, 15, 34), INK);
    g.shape("M-36 -74 L0 -160 L36 -74 Q0 -56 -36 -74 Z", { c, s: cs, sh: [16, 0], w: 6 });
    g.line("M-24 -88 L12 -124 M-6 -78 L22 -106 M10 -90 L-14 -118 M24 -86 L-24 -100", 3, { ends: 0.4 });
    g.shape("M0 -182 a13 13 0 1 0 .1 0 Z", { c: C.red, s: C.redShade, sh: [4, 4], w: 5 });
  });
  cone(-178, 62, 0.92, C.woodPale, C.wood);
  cone(178, 62, 0.92, C.woodPale, C.wood);
  tier(70, 216, 98, "#F7B7C9", C.pinkShade, 4, [-58, -36, 36, 58]);
  for (const x of [-186, -150, 150, 186]) strawberry(a, x, 62 + Math.abs(x) * -0.02, 0.72, x / 14);
  cone(-116, -22, 0.7, C.straw, C.strawShade);
  cone(116, -22, 0.7, C.straw, C.strawShade);
  tier(-30, 150, 88, "#FFE3A6", "#E7B65E", 9, [-40, -14, 14, 40]);
  for (const x of [-124, 124]) strawberry(a, x, -36, 0.6, x / 10);
  tier(-124, 92, 82, "#F7B7C9", C.pinkShade, 15, [-24, 24]);
  a.fill(arch(0, 184, 58, 84), INK);
  a.line("M-17 184 V112 M0 184 V102 M17 184 V112", 4, { c: [C.straw, PAPER], ends: 0.7 });
  for (const [x, h] of [[-46, 62], [0, 84], [46, 62]]) {
    a.shape(`M${x - 9} -128 V${-128 - h} H${x + 9} V-128 Z`, { c: PAPER, s: "#F3D3DE", sh: [6, 0], w: 5, h: false, inner: (g) => g.line(`M${x - 14} ${-128 - h + 22} l28 -14 M${x - 14} ${-128 - h + 46} l28 -14 M${x - 14} ${-128 - h + 70} l28 -14`, 7, { c: [C.red, INK], ends: 0.8 }) });
    a.shape(`M${x} ${-136 - h} C${x - 17} ${-148 - h} ${x - 8} ${-166 - h} ${x + 2} ${-186 - h} C${x + 4} ${-168 - h} ${x + 18} ${-152 - h} ${x} ${-136 - h} Z`, { c: "#FFB52E", s: "#EE6A1F", sh: [5, 0], w: 4.5, h: false });
  }
  strawberry(a, -70, -134, 0.54, -10);
  strawberry(a, 70, -134, 0.54, 10);
}

export function wholeCake(color) {
  const a = page(color, "#FBC3D3");
  a.fill("M0 0 H800 V230 Q600 260 420 226 T0 240 Z", "#F59AB5");
  a.focus(400, 320, 270, 260, 110, { seed: 9, w: 9, c: [PAPER, INK] });
  tower(a, 110, 470, 0.62, 6);
  tower(a, 700, 470, 0.62, 19, { flip: -1 });
  const lolly = (x, y, s, c, rot) => a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => {
    g.shape("M-7 40 H7 V260 H-7 Z", { c: PAPER, w: 6 });
    g.shape("M0 -56 a56 56 0 1 0 .1 0 Z", { c, s: C.redShade, sh: [12, 12], w: 7.5 });
    let sp = "M0 0";
    for (let i = 1; i < 60; i++) sp += `L${Math.cos(i * 0.3) * i * 0.84} ${Math.sin(i * 0.3) * i * 0.84}`;
    g.line(sp, 7, { c: PAPER, ends: 0.5 });
    if (!g.color) g.line(sp, 6, { ends: 0.5 });
  });
  lolly(92, 330, 1.02, C.red, -9);
  lolly(716, 316, 0.9, C.violet, 11);
  a.shape("M-20 500 Q200 470 400 486 T820 500 V660 H-20 Z", { c: ["#8FD07A", PAPER], s: C.leaf, sh: [0, -20], w: 7, h: false });
  a.group("translate(400 352) scale(1.08)", cake);
  a.shape("M352 552 C340 590 300 612 270 660 H540 C500 612 462 590 450 552 Z", { c: C.woodPale, s: C.wood, sh: [16, 0], w: 6.5 });
  a.line("M338 590 H466 M306 620 H496 M396 556 V590 M360 592 V620 M430 592 V620", 4, { ends: 0.5 });
  tower(a, 90, 660, 0.52, 3, { heads: [[-150, -20, 90], [0, -40, 100], [140, -10, 90], [250, 30, 70]] });
  tower(a, 700, 660, 0.52, 12, { heads: [[-220, 30, 70], [-110, -14, 90], [30, -44, 100], [170, -20, 90]] });
  return a;
}

// ----------------------------------------------------------------- 10 Wano

// A carp drawn along a curve: `spine(t)` runs from the nose to the tail.
export function koi(a, { spine, size = 74, red = C.red, patch = [[0.03, 0.2, -1.1, 0.06], [0.34, 0.54, -1.1, 0.42], [0.66, 0.84, -0.6, 1.1]] }) {
  const N = 60;
  const at = (t) => {
    const e = 0.004;
    const [x0, y0] = spine(Math.max(0, t - e));
    const [x1, y1] = spine(Math.min(1, t + e));
    const L = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [x, y] = spine(t);
    return { x, y, tx: (x1 - x0) / L, ty: (y1 - y0) / L };
  };
  const wide = (t) => size * (t < 0.32 ? 0.26 + 0.74 * Math.sin((t / 0.32) * (Math.PI / 2)) ** 0.86 : lerp(1, 0.26, ((t - 0.32) / 0.68) ** 1.3));
  const p = (t, v) => {
    const { x, y, tx, ty } = at(t);
    const w = wide(t);
    return [x - ty * v * w, y + tx * v * w];
  };
  const fin = (t, v, pts, c, s) => {
    const { tx, ty } = at(t);
    const [bx, by] = p(t, v);
    const m = ([u, q]) => [bx + tx * u - ty * q, by + ty * u + tx * q];
    const P = pts.map(m);
    const d = `M${P[0]} C${P[1]} ${P[2]} ${P[3]} C${P[4]} ${P[5]} ${P[6]} C${P[7]} ${P[8]} ${P[9]} Z`.replace(/,/g, " ");
    a.shape(d, { c, s, sh: [6, 8], w: 6.5, h: false });
    let ribs = "";
    for (let i = 1; i < 7; i++) {
      const k = i / 7;
      const root = [lerp(P[0][0], P[9][0], k), lerp(P[0][1], P[9][1], k)];
      const q = k < 0.5 ? [lerp(P[3][0], P[6][0], k * 1.2), lerp(P[3][1], P[6][1], k * 1.2)] : [lerp(P[3][0], P[6][0], 0.6 + (k - 0.5) * 0.7), lerp(P[3][1], P[6][1], 0.6 + (k - 0.5) * 0.7)];
      ribs += `M${root}L${[lerp(root[0], q[0], 0.86), lerp(root[1], q[1], 0.86)]}`.replace(/,/g, " ");
    }
    a.line(ribs, 3, { ends: 0.05 });
  };
  const f = [red, PAPER];
  const S = size / 74;
  const k = (l) => l.map(([u, v]) => [u * S, v * S]);
  // Tail, back fin and the fins on the far side.
  fin(0.97, -0.9, k([[-10, 4], [40, -60], [90, -92], [150, -96], [120, -40], [112, 30], [150, 118], [80, 110], [30, 60], [-8, 34]]), f, C.redShade);
  fin(0.36, -0.9, k([[-30, 6], [0, -46], [40, -62], [110, -46], [96, -30], [110, -10], [120, 0], [90, 10], [60, 12], [64, 14]]), f, C.redShade);
  fin(0.26, 0.86, k([[-20, -6], [0, 50], [40, 92], [96, 108], [92, 74], [70, 40], [58, 12], [40, 4], [34, 0], [30, -6]]), f, C.redShade);
  const left = [];
  const right = [];
  for (let i = 0; i <= N; i++) {
    left.push(p(i / N, -1));
    right.push(p(i / N, 1));
  }
  const nose = at(0);
  left.unshift([nose.x - nose.tx * size * 0.16, nose.y - nose.ty * size * 0.16]);
  const body = poly([...left, ...right.reverse()]);
  a.shape(body, {
    c: PAPER, s: "#CFE3EE", sh: [12, 16], w: 8.5, h: false,
    inner: (g) => {
      for (const [t0, t1, v0, v1] of patch) {
        const P = [];
        for (let i = 0; i <= 12; i++) P.push(p(lerp(t0, t1, i / 12), v0 + noise1(i * 0.7, t0 * 90) * 0.18));
        for (let i = 12; i >= 0; i--) P.push(p(lerp(t0, t1, i / 12) + noise1(i * 0.8, 7) * 0.012, v1 + noise1(i * 0.9, t1 * 70) * 0.2));
        g.fill(poly(P), [red, INK]);
      }
      let sc = "";
      let scInk = "";
      for (let row = 0; row < 21; row++) {
        const t = 0.25 + row * 0.034;
        for (let j = -4; j <= 4; j++) {
          const v = (j + (row % 2 ? 0.5 : 0)) / 4.4;
          if (Math.abs(v) > 1) continue;
          const [x0, y0] = p(t, v - 0.115);
          const [x1, y1] = p(t, v + 0.115);
          const [mx, my] = p(t + 0.042, v);
          const inPatch = patch.some(([t0, t1, v0, v1]) => t + 0.015 > t0 && t < t1 - 0.01 && v > v0 && v < v1);
          const s = `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`;
          if (inPatch) scInk += s;
          else sc += s;
        }
      }
      g.line(sc, 3.4, { ends: 0.25 });
      g.line(scInk, 3.4, { c: [INK, PAPER], ends: 0.25 });
      const G = [0, 0.25, 0.5, 0.75, 1].map((q) => p(0.215 + Math.sin(q * Math.PI) * 0.028, q * 1.9 - 0.95));
      g.line(`M${G[0]} Q${G[1]} ${G[2]} Q${G[3]} ${G[4]}`.replace(/,/g, " "), 6, { ends: 0.4 });
    },
  });
  // Eye, nostril, the line of the mouth and the cheek plate.
  const [ex, ey] = p(0.112, 0.42);
  a.shape(`M${ex} ${ey - 13 * S}a${13 * S} ${13 * S} 0 1 0 .1 0Z`, { c: C.straw, w: 5.5 });
  a.fill(`M${ex} ${ey - 7 * S}a${7 * S} ${7 * S} 0 1 0 .1 0Z`, INK);
  a.fill(`M${ex - 3 * S} ${ey - 5 * S}a${2.6 * S} ${2.6 * S} 0 1 0 .1 0Z`, PAPER);
  const [nx, ny] = p(0.036, 0.3);
  a.fill(`M${nx} ${ny - 4 * S}a${4 * S} ${3 * S} 0 1 0 .1 0Z`, INK);
  const curve = (...q) => `M${q[0]}C${q[1]} ${q[2]} ${q[3]}`.replace(/,/g, " ");
  a.line(curve(p(-0.0, 0.5), p(0.03, 0.5), p(0.055, 0.66), p(0.06, 0.92)), 6.5, { ends: 0.15 });
  a.line(curve(p(0.15, 0.96), p(0.185, 0.8), p(0.19, 0.4), p(0.165, 0.1)), 4.5, { ends: 0.05 });
  a.line(curve(p(0.13, 0.86), p(0.15, 0.76), p(0.155, 0.66), p(0.15, 0.56)), 3.4, { ends: 0.05 });
  const lip = (v, u, q) => {
    const [x, y] = p(0.015, v);
    const { tx, ty } = at(0);
    return `M${x} ${y}q${(tx * u - ty * q) * 0.7 * S} ${(ty * u + tx * q) * 0.2 * S} ${(tx * u - ty * q) * S} ${(ty * u + tx * q) * S}`;
  };
  a.line(lip(0.72, 20, 46) + lip(1.02, -14, 50) + lip(-0.6, 24, -40), 6, { ends: 0.08 });
}

const petal = (a, x, y, s, rot) => a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => g.shape("M0 0 C-12 -12 -10 -28 -4 -34 L0 -28 L5 -34 C11 -26 12 -12 0 0 Z", { c: C.pink, s: C.pinkShade, sh: [4, 2], w: 4, h: false }));

export function blossom(a, x, y, s, rot) {
  a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => {
    for (let i = 0; i < 5; i++) g.group(`rotate(${i * 72}) translate(0 -3)`, (p) => p.shape("M0 0 C-16 -8 -18 -28 -7 -36 L0 -30 L7 -36 C18 -28 16 -8 0 0 Z", { c: C.pink, s: C.pinkShade, sh: [4, 3], w: 4.2, h: false }));
    g.fill("M0 -6 a6 6 0 1 0 .1 0 Z", [C.redShade, INK]);
  });
}

export function torii(a, { c = C.red, s = C.redShade } = {}) {
  for (const x of [-116, 116]) {
    a.shape(`M${x - 17 + x * 0.09} 170 L${x - 14} -110 H${x + 14} L${x + 17 + x * 0.09} 170 Z`, { c, s, sh: [12, 0], w: 7.5 });
    a.shape(`M${x - 22 + x * 0.09} 170 V136 H${x + 22 + x * 0.09} V170 Z`, { c: INK, w: 5 });
  }
  a.shape("M-168 -66 H168 V-38 H-168 Z", { c, s, sh: [0, 10], w: 7 });
  a.shape("M-24 -104 H24 V-34 H-24 Z", { c: C.straw, s: C.strawShade, sh: [8, 0], w: 6 });
  a.shape("M-196 -130 Q0 -102 196 -130 L188 -98 Q0 -72 -188 -98 Z", { c, s, sh: [0, 12], w: 7.5 });
  a.shape("M-216 -160 Q0 -122 216 -160 L204 -126 Q0 -96 -204 -126 Z", { c: INK, w: 6 });
  a.line("M-190 -146 Q0 -110 120 -132", 4, { c: PAPER, ends: 0.1 });
}

export function wano(color) {
  const a = page(color, "#FBE3B5");
  a.fill("M400 -40 a210 210 0 1 0 .1 0 Z", ["#E3412E", PAPER]);
  if (!color) {
    a.line("M400 -40 a210 210 0 1 0 .1 0 Z", 7);
    a.focus(400, 170, 226, 226, 150, { seed: 5, w: 12, vary: 0.25 });
  }
  // The falls, between two cliffs.
  a.shape("M196 700 V190 Q300 158 400 176 Q520 160 612 190 V700 Z", { c: ["#5DB9E6", PAPER], w: 6.5 });
  const r = rng(7);
  let deep = "";
  let foamy = "";
  let ink = "";
  for (let i = 0; i < 60; i++) {
    const x = 204 + r() * 400;
    const y = 190 + r() * 200;
    const L = 120 + r() * 300;
    const l = `M${x} ${y}q${(r() - 0.5) * 12} ${L / 2} ${(r() - 0.5) * 16} ${L}`;
    if (i % 3 === 0) deep += l;
    else if (i % 3 === 1) foamy += l;
    else ink += l;
  }
  a.line(deep, 13, { c: ["#1F86C4", INK], ends: 0.02 });
  a.line(foamy, 11, { c: PAPER, ends: 0.02 });
  a.line(ink, 4.5, { ends: 0.02 });
  const cliff = (d, seed) => a.shape(d, { c: ["#3E4A57", INK], s: ["#222B36", INK], sh: [26, 10], w: 8, seed, h: false });
  cliff("M-30 700 V250 L40 226 L96 250 L150 214 L214 236 L196 300 L232 356 L204 430 L240 500 L214 580 L250 700 Z", 3);
  cliff("M830 700 V230 L760 206 L702 236 L640 200 L592 232 L616 300 L580 370 L610 440 L572 520 L598 600 L560 700 Z", 5);
  a.line("M40 226 L70 330 L46 420 M150 214 L132 300 L160 380 L128 470 M96 250 L104 300 M760 206 L742 310 L770 400 M640 200 L668 300 L640 380 L672 470 M702 236 L700 290 M70 480 L96 560 M730 470 L700 560", 5.5, { c: ["#8391A0", PAPER], ends: 0.05 });
  a.group("translate(638 122) scale(.5)", (g) => torii(g));
  // The carp, climbing.
  const P = [[300, 96], [560, 170], [250, 330], [478, 530]];
  const spine = (t) => {
    const u = 1 - t;
    return [0, 1].map((q) => u * u * u * P[0][q] + 3 * u * u * t * P[1][q] + 3 * u * t * t * P[2][q] + t * t * t * P[3][q]);
  };
  koi(a, { spine, size: 86 });
  foam(a, [[170, 640], [260, 590], [350, 606], [440, 580], [540, 600], [640, 640]], 18, 44, 12, { w: 6.5 });
  a.spray(470, 540, 22, 60, 240, 200, 340, { size: 12, w: 4.6, seed: 5 });
  // Cherry branch.
  a.line("M-20 60 C60 50 90 96 160 86 C210 80 240 56 290 70 M96 84 C110 120 140 134 176 136 M200 78 C214 50 236 40 262 30", 13, { c: ["#4B2A1D", INK], ends: 0.3 });
  for (const [x, y, s, t] of [[40, 40, 1, 0], [84, 104, 1.15, 30], [150, 60, 1.1, 12], [186, 140, 0.95, 50], [232, 66, 1.05, 20], [276, 30, 0.85, 40], [292, 80, 0.8, 5], [128, 128, 0.8, 60], [12, 90, 0.9, 25]]) blossom(a, x, y, s, t);
  for (const [x, y, s, t] of [[330, 40, 0.7, 40], [520, 60, 0.8, 120], [700, 60, 0.7, 200], [560, 300, 0.8, 80], [250, 300, 0.75, 160], [660, 420, 0.8, 30], [110, 400, 0.8, 220], [470, 26, 0.6, 300]]) petal(a, x, y, s, t);
  return a;
}

// -------------------------------------------------------------- 11 Egghead

export function eggLab(a) {
  const shell = { c: "#FFF6E0", s: "#E9C98B" };
  // Pipes behind.
  a.line("M-128 60 C-200 60 -204 -20 -186 -70 M132 40 C206 40 212 -30 196 -84", 24, { c: INK, ends: 0.95 });
  a.line("M-128 60 C-200 60 -204 -20 -186 -70 M132 40 C206 40 212 -30 196 -84", 13, { c: C.steel, ends: 0.95 });
  for (const [x, y] of [[-186, -86], [196, -100]]) a.shape(`M${x - 22} ${y + 22} L${x - 28} ${y - 14} H${x + 28} L${x + 22} ${y + 22} Z`, { c: C.red, s: C.redShade, sh: [10, 0], w: 6 });
  // Glass dome with a light burning inside, under a lifted cap of shell.
  a.shape("M-104 -52 C-100 -130 -60 -176 0 -178 C60 -176 100 -130 104 -52 Z", { c: ["#9BE4F2", PAPER], s: ["#4DB4D6", PAPER], sh: [20, 6], w: 7, h: { sh: [24, 8], a: 60, g: 9, w: 3 } });
  a.shape("M-26 -52 L-20 -104 H20 L26 -52 Z", { c: C.steel, s: C.steelShade, sh: [14, 0], w: 5 });
  a.shape("M0 -146 a24 24 0 1 0 .1 0 Z", { c: "#FFE45C", s: "#F5A21C", sh: [6, 6], w: 5.5, h: false });
  a.line("M-80 -72 C-78 -112 -60 -140 -38 -154", 8, { c: PAPER, ends: 0.1 });
  if (!a.color) a.line("M-80 -72 C-78 -112 -60 -140 -38 -154", 4, { ends: 0.1 });
  const low = "M-142 -40 L-104 -62 L-76 -28 L-40 -64 L-6 -26 L34 -62 L66 -28 L102 -60 L142 -34 C152 60 100 172 0 174 C-100 172 -152 60 -142 -40 Z";
  a.shape(low, { ...shell, sh: [44, 16], w: 9, h: { sh: [50, 18], a: 58, g: 10, w: 3.6, r: 0.5 } });
  a.group("translate(18 -178) rotate(13)", (g) => {
    g.shape("M-112 6 C-104 -66 -58 -124 0 -128 C58 -124 104 -66 112 6 L78 -20 L44 14 L8 -20 L-30 14 L-68 -18 Z", { ...shell, sh: [28, 8], w: 8.5, h: { sh: [32, 10], a: 58, g: 9, w: 3.2, r: 0.5 } });
    g.line("M0 -128 V-168", 6, { ends: 0.8 });
    g.shape("M0 -190 a13 13 0 1 0 .1 0 Z", { c: C.red, s: C.redShade, sh: [4, 4], w: 5.5, h: false });
  });
  // Belt, portholes and hatch.
  a.shape("M-138 36 Q0 82 138 36 L132 68 Q0 114 -132 68 Z", { c: "#F08A2C", s: "#B8541A", sh: [36, 0], w: 6.5 });
  a.fill([-100, -62, -22, 22, 62, 100].map((x) => `M${x} ${60 - Math.abs(x) * 0.12 + 6}a5 5 0 1 0 .1 0Z`).join(""), INK);
  for (const [x, y, q] of [[-72, 6, 22], [0, 16, 26], [72, 6, 22]]) {
    a.shape(`M${x} ${y - q}a${q} ${q} 0 1 0 .1 0Z`, { c: C.steel, w: 6 });
    a.shape(`M${x} ${y - q + 8}a${q - 8} ${q - 8} 0 1 0 .1 0Z`, { c: ["#9BE4F2", INK], w: 4 });
    a.line(`M${x - q * 0.36} ${y + 2}q1 ${-q * 0.3} ${q * 0.34} ${-q * 0.36}`, 4, { c: PAPER, ends: 0.3 });
  }
  a.shape("M-26 166 V126 Q0 106 26 126 V166 Q0 172 -26 166 Z", { c: C.steel, s: C.steelShade, sh: [12, 0], w: 6 });
  a.line("M0 116 V168", 4, { ends: 0.8 });
}

export function egghead(color) {
  const a = page(color, "#FFC45A");
  a.fill("M0 0 H800 V200 Q560 236 380 204 T0 214 Z", "#F59A3A");
  a.focus(400, 280, 290, 250, 130, { seed: 21, w: 10, c: [PAPER, INK] });
  // Two orbiting rings, half behind the egg.
  const ring = (rx, ry, rot, half, c) => a.group(`translate(400 316) rotate(${rot})`, (g) => {
    const d = half ? `M${-rx} 0 A${rx} ${ry} 0 0 0 ${rx} 0` : `M${-rx} 0 A${rx} ${ry} 0 0 1 ${rx} 0`;
    g.line(d, 20, { c: INK, ends: 0.95 });
    g.line(d, 9, { c, ends: 0.95 });
  });
  // Rock it all floats on.
  a.shape("M176 498 Q240 468 400 466 Q560 468 624 498 Q600 536 566 540 L548 566 L506 560 L478 622 L444 590 L402 660 L364 590 L326 612 L300 556 L252 562 L236 536 Q194 530 176 498 Z", { c: ["#7A6A5B", PAPER], s: ["#4A3D33", PAPER], sh: [30, 20], w: 8, h: { sh: [44, 30], a: 70, g: 9, w: 4, r: 0.5 } });
  a.line("M262 504 L284 534 M352 508 L342 556 L356 580 M446 508 L458 548 L444 584 M540 504 L522 536", 4.5, { ends: 0.1 });
  a.shape("M176 498 Q240 468 400 466 Q560 468 624 498 Q590 516 560 506 Q530 526 500 510 Q460 530 420 512 Q380 530 346 510 Q306 526 276 508 Q236 520 176 498 Z", { c: C.leaf, s: C.leafShade, sh: [0, -10], w: 7, h: false });
  ring(330, 84, -14, false, [C.red, PAPER]);
  a.group("translate(400 318) scale(.98)", eggLab);
  ring(330, 84, -14, true, [C.red, PAPER]);
  // Little satellites.
  for (const [x, y, s, t] of [[118, 170, 0.8, -18], [694, 214, 0.7, 16], [662, 88, 0.5, 30]]) a.group(`translate(${x} ${y}) rotate(${t}) scale(${s})`, (g) => {
    g.shape("M-88 -20 H-34 V20 H-88 Z M34 -20 H88 V20 H34 Z", { c: "#3FA9DC", s: C.sea, sh: [0, 10], w: 6 });
    g.line("M-70 -20 V20 M-52 -20 V20 M52 -20 V20 M70 -20 V20 M-88 0 H-34 M34 0 H88", 3.4, { ends: 0.7 });
    g.shape("M-32 -26 H32 V26 H-32 Z", { c: C.cream, s: C.creamShade, sh: [14, 6], w: 6.5 });
    g.fill("M0 -14 a14 14 0 1 0 .1 0 Z", INK);
    g.fill("M-5 -8 a5 5 0 1 0 .1 0 Z", PAPER);
  });
  tower(a, 110, 650, 0.6, 7, { heads: [[-140, -30, 100], [20, -60, 110], [160, -10, 90], [-40, 20, 100], [240, 30, 64]] });
  tower(a, 700, 650, 0.6, 15, { heads: [[-250, 30, 60], [-150, -10, 86], [0, -56, 108], [140, -34, 100], [40, 20, 100]] });
  return a;
}

// ---------------------------------------------------------------- 12 Elbaf

export function helmet(a) {
  mirror(a, (g) => {
    g.shape("M-128 -26 C-210 -20 -266 -76 -262 -168 C-260 -214 -236 -252 -214 -270 C-222 -206 -196 -148 -122 -108 Z", { c: C.cream, s: C.creamShade, sh: [12, 18], w: 8.5, h: { sh: [14, 20], a: 30, g: 9, w: 3.2, r: 0.5 } });
    g.line("M-236 -92 Q-222 -118 -198 -128 M-254 -130 Q-236 -156 -214 -164 M-258 -172 Q-242 -194 -222 -200 M-200 -52 Q-188 -78 -164 -92", 4.5, { ends: 0.15 });
    g.shape("M-134 -20 L-112 -120 L-88 -112 L-104 -10 Z", { c: C.straw, s: C.strawShade, sh: [8, 0], w: 6.5 });
  });
  a.shape("M-142 60 C-150 -84 -96 -176 0 -180 C96 -176 150 -84 142 60 Z", { c: C.steel, s: C.steelShade, sh: [48, 8], w: 9, h: { sh: [56, 10], a: 72, g: 10, w: 3.8, r: 0.55 } });
  a.line("M-104 -40 C-100 -96 -78 -134 -46 -154", 10, { c: PAPER, ends: 0.05 });
  if (!a.color) a.line("M-104 -40 C-100 -96 -78 -134 -46 -154", 4, { ends: 0.05 });
  a.shape("M-17 -184 H17 L22 40 H-22 Z", { c: C.straw, s: C.strawShade, sh: [14, 0], w: 6.5 });
  a.shape("M-154 34 Q0 78 154 34 L152 80 Q0 126 -152 80 Z", { c: C.straw, s: C.strawShade, sh: [40, 0], w: 8 });
  a.shape("M-26 62 L26 62 L18 176 Q0 190 -18 176 Z", { c: C.straw, s: C.strawShade, sh: [14, 0], w: 7.5 });
  a.fill([-126, -84, -46, 46, 84, 126].map((x) => `M${x} ${70 - Math.abs(x) * 0.13}a8 8 0 1 0 .1 0Z`).join("") + "M0 -140 a7 7 0 1 0 .1 0 Z M0 -86 a7 7 0 1 0 .1 0 Z M0 -32 a7 7 0 1 0 .1 0 Z", INK);
  // Cheek guards and the dark under the brim.
  mirror(a, (g) => {
    g.fill("M-128 92 Q-70 116 -26 114 L-20 176 C-60 176 -110 160 -128 92 Z", INK);
    g.shape("M-150 82 C-150 134 -132 170 -96 190 C-86 160 -92 128 -106 102 Z", { c: C.steel, s: C.steelShade, sh: [10, 6], w: 7 });
  });
}

export function elbaf(color) {
  const a = page(color, "#8FD6F2");
  a.fill("M0 0 H800 V170 Q600 200 400 168 T0 182 Z", "#4FB6E6");
  // A rainbow, or its rings in black and white.
  ["#E3412E", "#F5A21C", "#FFE45C", "#58A83A", "#2B7FC4"].forEach((c, i) => a.line(`M${-40 + i * 17} 520 A${440 - i * 17} ${440 - i * 17} 0 0 1 ${840 - i * 17} 520`, color ? 18 : 4, { c: [c, INK], ends: 0.95, wob: 0 }));
  tower(a, 90, 430, 0.5, 5);
  tower(a, 716, 430, 0.5, 9, { flip: -1 });
  const peak = (d, snow, seed) => {
    a.shape(d, { c: ["#5E86A8", PAPER], s: ["#3A5D7D", PAPER], sh: [60, 0], w: 7.5, seed, h: { sh: [70, 0], a: 60, g: 11, w: 4, r: 0.5 } });
    a.shape(snow, { c: PAPER, w: 6, seed });
  };
  peak("M-40 520 L70 300 L110 330 L160 268 L300 520 Z", "M70 300 L110 330 L160 268 L196 334 L170 322 L150 352 L124 336 L96 360 L74 340 L40 360 Z", 3);
  peak("M500 520 L640 250 L690 306 L736 280 L860 520 Z", "M640 250 L690 306 L736 280 L772 346 L744 334 L716 356 L684 338 L654 366 L632 336 L596 336 Z", 6);
  a.shape("M-20 660 V470 Q150 420 300 450 Q400 420 520 450 Q680 420 820 470 V660 Z", { c: C.leaf, s: C.leafShade, sh: [0, -34], w: 7.5, h: false });
  a.group("translate(404 300) scale(1.18)", helmet);
  // Trees and cabins at its foot, to show how big it is.
  const pine = (x, y, s) => a.group(`translate(${x} ${y}) scale(${s})`, (g) => {
    g.shape("M-6 0 V-20 H6 V0 Z", { c: C.woodShade, w: 4 });
    g.shape("M0 -110 L22 -72 L14 -74 L34 -40 L22 -42 L42 -10 Q0 2 -42 -10 L-22 -42 L-34 -40 L-14 -74 L-22 -72 Z", { c: ["#2F7A3B", INK], s: ["#1D5230", INK], sh: [14, 0], w: 5.5, h: false });
  });
  const cabin = (x, y, s, c) => a.group(`translate(${x} ${y}) scale(${s})`, (g) => {
    g.shape("M-40 0 V-34 H40 V0 Z", { c: C.woodPale, s: C.wood, sh: [16, 0], w: 5.5 });
    g.shape("M-54 -28 L-34 -70 H34 L54 -28 Q0 -36 -54 -28 Z", { c, s: C.redShade, sh: [0, 14], w: 6 });
    g.line("M-34 -70 l-14 -14 M34 -70 l14 -14", 5, { ends: 0.5 });
    g.fill("M-9 0 V-22 H9 V0 Z M-30 -10 V-22 H-18 V-10 Z M18 -10 V-22 H30 V-10 Z", INK);
  });
  for (const [x, y, s] of [[60, 520, 1], [112, 534, 0.84], [22, 548, 1.05], [560, 520, 0.72], [752, 520, 1.02], [700, 534, 0.86], [796, 548, 1.05], [250, 510, 0.66]]) pine(x, y, s);
  cabin(176, 552, 0.96, C.red);
  cabin(632, 552, 0.96, C.red);
  // The fjord, with a longship passing.
  a.shape(wave(584, 14, 3), { c: [C.sea, INK], s: [C.seaDeep, INK], sh: [0, -26], w: 6.5, h: false });
  swells(a, 0, 800, 594, 640, 5, { c: [C.seaLight, PAPER], w: 4.5, rows: 3, l: 100 });
  a.group("translate(404 594) scale(.86)", (g) => {
    g.line("M0 6 V-150", 7, { ends: 0.8 });
    g.shape("M-62 -140 Q0 -152 62 -140 Q82 -96 66 -46 Q0 -62 -66 -46 Q-52 -96 -62 -140 Z", { c: C.sail, s: C.sailShade, sh: [14, 4], w: 6, inner: (q) => q.fill("M-48 -160 H-24 V-30 H-54 Z M-8 -160 H16 V-30 H-8 Z M34 -160 H56 L64 -30 H34 Z", [C.red, INK]) });
    g.shape("M-150 -18 C-176 -44 -168 -88 -140 -98 C-126 -102 -112 -92 -118 -80 C-132 -84 -142 -72 -132 -48 C-124 -28 -110 -14 -84 -10 H84 C110 -14 126 -28 130 -50 C134 -66 152 -66 152 -48 C152 -10 120 34 72 34 H-72 C-112 34 -138 12 -150 -18 Z", { c: C.wood, s: C.woodShade, sh: [8, 16], w: 7 });
    for (let i = -3; i <= 3; i++) g.shape(`M${i * 24} -14a11 11 0 1 0 .1 0Z`, { c: i % 2 ? C.straw : C.red, w: 4.2 });
  });
  foam(a, [[250, 622], [320, 612], [404, 624], [500, 612], [566, 624]], 7, 14, 4, { w: 4.5 });
  gull(a, 590, 90, 0.5, -10);
  gull(a, 210, 110, 0.4, 12);
  return a;
}
