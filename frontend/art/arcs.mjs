// The twelve arc illustrations. Each one is a single big subject, drawn
// around (0, 0) in a box about 400 units across so the chart can use it at a
// small size too, then staged in an 800 x 640 scene.
import { Art, INK, PAPER, clamp, lerp, noise1, poly, rng } from "./ink.mjs";
import { C, gull, mirror, skull, swells } from "./parts.mjs";
import { foam, tower } from "./hero.mjs";

const W = 800;
const H = 640;
const deg = Math.PI / 180;
const page = (color, bg) => new Art(W, H, { color, bg });

// ------------------------------------------------------------- 1 East Blue

export function strawHat(a) {
  a.shape("M-168 6 C-164 -30 -90 -46 0 -46 C92 -46 168 -28 170 8 C172 40 98 58 4 58 C-92 58 -170 42 -168 6 Z", { c: C.straw, s: C.strawShade, sh: [10, 14], w: 6.5 });
  a.line("M-140 12 C-112 34 -50 44 6 44 C72 44 126 32 146 10 M-122 -8 C-104 12 -46 24 4 24 M20 24 C70 22 110 10 126 -8 M-150 26 l-18 8 M152 24 l20 6 M-60 56 l-6 12 M74 53 l10 11", 3, { ends: 0.05 });
  a.shape("M-84 0 C-92 -96 -52 -134 0 -134 C54 -134 94 -96 86 0 Q0 34 -84 0 Z", { c: C.straw, s: C.strawShade, sh: [20, 8], w: 6.5, h: { sh: [22, 8], a: 64, g: 8, w: 2.6 } });
  a.line("M-52 -112 C-30 -96 24 -94 52 -112 M-74 -78 C-40 -58 40 -56 76 -78 M-30 -126 C-34 -100 -40 -80 -42 -56 M22 -128 C28 -100 34 -80 36 -58", 2.8, { ends: 0.05 });
  a.shape("M-86 -6 Q0 30 88 -6 L89 -46 Q0 -12 -88 -46 Z", { c: [C.red, INK], s: [C.redShade, INK], sh: [18, 0], w: 6 });
}

export function barrel(a) {
  const d = "M-104 -150 C-146 -70 -146 70 -104 150 Q0 190 104 150 C146 70 146 -70 104 -150 Q0 -186 -104 -150 Z";
  a.shape(d, {
    c: C.wood, s: C.woodShade, sh: [46, 6], w: 8, h: { sh: [54, 6], a: 78, g: 9, w: 3.4, r: 0.5 },
    inner: (g) => {
      g.line("M-66 -170 C-92 -70 -92 70 -66 172 M-24 -178 C-32 -70 -32 70 -24 182 M24 -178 C32 -70 32 70 24 182 M66 -170 C92 -70 92 70 66 172", 4.5, { ends: 0.6 });
      g.line("M-96 -40 q8 -16 4 -44 M-44 70 q6 -26 0 -50 M4 -20 q8 22 2 52 M52 -60 q8 20 4 40 M-8 100 q6 14 2 34", 3, { ends: 0.05 });
    },
  });
  for (const [y, k] of [[-104, 128], [100, 129]]) a.shape(`M${-k} ${y} Q0 ${y + 42} ${k} ${y} L${k + 3} ${y + 30} Q0 ${y + 74} ${-k - 3} ${y + 30} Z`, { c: C.steel, s: C.steelShade, sh: [40, 4], w: 6 });
  a.fill("M-96 -78 a5 5 0 1 0 .1 0 Z M92 -78 a5 5 0 1 0 .1 0 Z M-98 127 a5 5 0 1 0 .1 0 Z M96 127 a5 5 0 1 0 .1 0 Z", INK);
  a.shape("M-104 -150 Q0 -190 104 -150 Q0 -108 -104 -150 Z", { c: C.woodPale, s: C.wood, sh: [0, 9], w: 6 });
}

const wave = (y, amp, seed, base = 700) => {
  const r = rng(seed);
  let d = `M-40 ${y}`;
  let x = -40;
  while (x < W + 40) {
    const L = 120 + r() * 120;
    d += `q${L * 0.3} ${-amp * (0.7 + r() * 0.6)} ${L * 0.62} ${-amp * 0.2}q${L * 0.2} ${amp * 0.5} ${L * 0.38} ${amp * 0.2}`;
    x += L;
  }
  return `${d}V${base}H-40Z`;
};

function eastBlue(color) {
  const a = page(color, C.sky);
  a.fill("M0 250 Q200 230 420 252 T800 240 V460 H0 Z", C.skyPale);
  a.focus(420, 300, 330, 270, 80, { seed: 8, w: 9, c: [PAPER, INK] });
  tower(a, 150, 400, 0.62, 5);
  tower(a, 680, 410, 0.56, 11, { flip: -1 });
  gull(a, 640, 120, 0.62, 10);
  gull(a, 176, 96, 0.44, -8);
  a.shape("M-20 420 H820 V700 H-20 Z", { c: [C.sea, INK], w: 6 });
  swells(a, 0, 800, 428, 520, 3, { c: [C.seaLight, PAPER], w: 4.5, rows: 5, l: 110 });
  a.group("translate(410 386) rotate(-13)", (g) => {
    barrel(g);
    g.group("translate(8 -186) rotate(5)", strawHat);
  });
  a.shape(wave(520, 46, 5), { c: C.sea, s: C.seaDeep, sh: [0, -40], w: 8, h: false });
  if (!color) a.fill("M-20 600 Q200 560 400 596 T820 580 V660 H-20 Z", INK);
  a.line("M40 560 Q130 530 220 560 M300 580 Q400 546 500 580 M560 556 Q640 530 740 562 M120 610 Q220 584 330 612 M470 616 Q580 590 700 614", 6, { c: [C.seaLight, INK], ends: 0.05 });
  foam(a, [[230, 520], [300, 484], [390, 508], [480, 486], [590, 520]], 13, 32, 6, { w: 5.5 });
  a.spray(300, 470, 9, 30, 130, 200, 270, { size: 12, w: 4.5, seed: 3 });
  a.spray(540, 470, 9, 30, 130, 280, 340, { size: 12, w: 4.5, seed: 5 });
  return a;
}

// -------------------------------------------------------------- 2 Alabasta

const onion = (x, y, r, k = 1.25) => `M${x - r * 0.72} ${y} C${x - r * 1.35} ${y - r * 0.55} ${x - r * 0.9} ${y - r * 1.05} ${x - r * 0.3} ${y - r * 1.4 * k} Q${x - r * 0.06} ${y - r * 1.6 * k} ${x} ${y - r * 1.95 * k} Q${x + r * 0.06} ${y - r * 1.6 * k} ${x + r * 0.3} ${y - r * 1.4 * k} C${x + r * 0.9} ${y - r * 1.05} ${x + r * 1.35} ${y - r * 0.55} ${x + r * 0.72} ${y} Z`;
const arch = (x, y, w, h) => `M${x - w / 2} ${y} V${y - h * 0.55} Q${x - w / 2} ${y - h * 0.82} ${x} ${y - h} Q${x + w / 2} ${y - h * 0.82} ${x + w / 2} ${y - h * 0.55} V${y} Z`;

export function palace(a) {
  const stone = { c: C.cream, s: C.creamShade };
  const dome = (x, y, r, c, s) => {
    a.line(`M${x} ${y - r * 2.4}V${y - r * 2.9}`, 6);
    a.fill(`M${x} ${y - r * 3.1} a${r * 0.13} ${r * 0.13} 0 1 0 .1 0 Z`, INK);
    a.shape(onion(x, y, r), { c, s, sh: [r * 0.34, r * 0.1], w: 6, h: { sh: [r * 0.36, r * 0.1], a: 70, g: 7, w: 2.6 } });
    a.line(`M${x - r * 0.36} ${y - 2} C${x - r * 0.72} ${y - r * 0.7} ${x - r * 0.4} ${y - r * 1.3} ${x - r * 0.05} ${y - r * 2} M${x + r * 0.36} ${y - 2} C${x + r * 0.72} ${y - r * 0.7} ${x + r * 0.4} ${y - r * 1.3} ${x + r * 0.05} ${y - r * 2}`, 2.8, { ends: 0.1 });
    a.shape(`M${x - r * 0.86} ${y - 10} H${x + r * 0.86} V${y + 8} H${x - r * 0.86} Z`, { c: C.straw, s: C.strawShade, sh: [0, 7], w: 5 });
  };
  for (const x of [-168, 168]) {
    a.shape(`M${x - 30} 150 L${x - 24} -40 H${x + 24} L${x + 30} 150 Z`, { ...stone, sh: [18, 0], w: 6 });
    dome(x, -46, 36, C.red, C.redShade);
    a.fill(arch(x, 10, 18, 40) + arch(x, 90, 18, 40), INK);
  }
  a.shape("M-134 150 V-8 H134 V150 Z", { ...stone, sh: [30, 0], w: 6.5 });
  dome(0, -28, 92, C.sky, C.skyDeep);
  for (const x of [-84, 84]) dome(x, -14, 30, C.leaf, C.leafShade);
  a.shape("M-150 -14 H150 V10 H-150 Z", { c: C.woodPale, s: C.wood, sh: [0, 9], w: 5.5 });
  a.fill([-104, -62, 62, 104].map((x) => arch(x, 126, 26, 82)).join(""), INK);
  a.shape(arch(0, 150, 74, 128), { c: C.straw, s: C.strawShade, w: 5.5 });
  a.fill(arch(0, 150, 50, 104), INK);
}

function alabasta(color) {
  const a = page(color, "#FFD27A");
  a.fill("M0 0 H800 V210 Q600 240 400 214 T0 226 Z", "#FFB84A");
  a.fill("M400 62 a196 196 0 1 0 .1 0 Z", ["#FFF1BE", PAPER]);
  a.focus(400, 258, 214, 214, 120, { seed: 3, w: 10, c: ["#F28C28", INK], vary: 0.3 });
  a.line("M400 62 a196 196 0 1 0 .1 0 Z", 6);
  a.shape("M-20 470 L120 452 L196 398 L610 398 L672 448 L820 462 V660 H-20 Z", { c: C.woodPale, s: C.wood, sh: [30, 8], w: 7 });
  a.line("M216 410 L204 470 M270 408 L262 452 M560 408 L574 470 M604 410 L622 446 M330 410 V436 M500 410 l6 40", 4, { ends: 0.05 });
  a.group("translate(400 262) scale(1.04)", palace);
  const dune = (d, lee, seed) => {
    a.shape(d, { c: "#F6C468", w: 7 });
    a.shape(lee, { c: ["#C77E2A", INK], w: 5, seed });
  };
  dune("M-40 520 Q130 444 270 470 Q420 500 560 560 L820 640 V680 H-40 Z", "M270 470 Q360 520 330 580 Q300 630 360 680 H820 V640 L560 560 Q420 500 270 470 Z", 4);
  dune("M820 500 Q700 470 600 530 Q480 600 330 660 H840 Z", "M600 530 Q640 580 620 620 Q610 650 640 680 H840 V500 Q700 470 600 530 Z", 6);
  a.line("M-20 560 Q100 510 230 516 M-10 600 Q110 556 250 560 M10 640 Q130 600 270 606 M430 640 Q520 590 590 570", 4, { ends: 0.05 });
  if (!color) a.line("M400 540 Q500 570 600 610 M380 590 Q480 600 580 636 M690 540 Q750 540 800 560 M680 590 Q740 584 800 604", 4, { c: PAPER, ends: 0.05 });
  return a;
}

// ------------------------------------------------------------ 3 Sky Island

export function bell(a) {
  const body = "M-34 -150 C-96 -140 -112 -86 -118 -20 C-124 48 -136 96 -178 132 Q-184 150 -168 158 Q0 206 168 158 Q184 150 178 132 C136 96 124 48 118 -20 C112 -86 96 -140 34 -150 Q0 -156 -34 -150 Z";
  a.shape("M-24 168 C-34 200 -22 222 0 222 C22 222 34 200 24 168 Z", { c: C.woodPale, s: C.wood, sh: [12, 2], w: 6 });
  a.shape(body, {
    c: "#FFC21F", s: "#D9831A", sh: [54, 10], w: 9, h: { sh: [62, 12], a: 80, g: 10, w: 3.8, r: 0.55 },
    inner: (g) => {
      g.shape("M-140 78 Q0 122 140 78 L150 104 Q0 150 -150 104 Z", { c: "#FFE07A", s: "#E8A32B", sh: [40, 0], w: 5, h: false });
      g.line("M-112 -52 Q0 -20 112 -52 M-116 -34 Q0 -2 116 -34 M-160 126 Q0 174 160 126", 4.5, { ends: 0.7 });
      let teeth = "";
      for (let i = -5; i <= 5; i++) {
        const x = i * 22;
        const y = 34 - Math.abs(i) * 1.8;
        teeth += `M${x - 9} ${y - 26 + 6} L${x} ${y} L${x + 9} ${y - 26 + 6} Z`;
      }
      g.fill(teeth, INK);
      g.fill("M-86 -126 C-104 -96 -106 -66 -106 -56 L-88 -52 C-88 -84 -80 -112 -66 -134 Z", ["#FFF3C4", PAPER]);
    },
  });
  a.shape("M-40 -146 C-46 -196 46 -196 40 -146 L22 -146 C24 -172 -24 -172 -22 -146 Z", { c: "#FFC21F", s: "#D9831A", sh: [10, 4], w: 6.5 });
}

const vine = (a, d, seed, size = 20) => {
  a.line(d, 9, { c: [C.leafShade, INK], ends: 0.5 });
  if (a.color) a.line(d, 3, { ends: 0.3 });
  const r = rng(seed);
  const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
  for (let i = 0; i + 3 < nums.length; i += 2) {
    for (let k = 0; k < 3; k++) {
      const t = (k + r() * 0.6) / 3;
      const x = lerp(nums[i], nums[i + 2], t);
      const y = lerp(nums[i + 1], nums[i + 3], t);
      const s = size * (0.7 + r() * 0.6);
      const ang = r() * 360;
      a.group(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)}) scale(${(s / 20).toFixed(2)})`, (g) => {
        g.shape("M0 0 C-4 -14 6 -26 26 -28 C28 -12 18 2 0 0 Z", { c: C.leaf, s: C.leafShade, sh: [4, 4], w: 4, h: false });
        g.line("M2 -2 L20 -22", 2, { ends: 0.2 });
      });
    }
  }
};

export function belfry(a) {
  const post = { c: C.cream, s: C.creamShade };
  for (const x of [-212, 212]) {
    a.shape(`M${x - 30} 236 L${x - 25} -210 H${x + 25} L${x + 30} 236 Z`, { ...post, sh: [20, 0], w: 7 });
    a.line(`M${x - 26} -120 h50 M${x - 28} -20 h54 M${x - 28} 80 h56 M${x - 8} -120 v100 M${x + 8} -20 v100 M${x - 4} 80 v90`, 3.6, { ends: 0.4 });
    a.shape(`M${x - 42} -234 H${x + 42} L${x + 32} -204 H${x - 32} Z`, { ...post, sh: [0, 10], w: 6.5 });
  }
  a.shape("M-276 -234 C-170 -316 170 -316 276 -234 L268 -210 C170 -274 -170 -274 -268 -210 Z", { ...post, sh: [4, 16], w: 7.5 });
  a.line("M-200 -262 l6 22 M-110 -286 l4 22 M0 -296 v22 M110 -286 l-4 22 M200 -262 l-6 22", 3.6, { ends: 0.5 });
}

function skypiea(color) {
  const a = page(color, ["#6CC6EE", INK]);
  a.fill("M0 0 H800 V240 Q600 200 400 236 T0 220 Z", ["#3FAEE4", INK]);
  a.focus(400, 320, 240, 220, 130, { seed: 6, w: 11, c: ["#FFF2B8", PAPER] });
  tower(a, 90, 560, 0.7, 3);
  tower(a, 730, 560, 0.72, 8, { flip: -1 });
  a.group("translate(400 316) scale(.98)", (g) => {
    belfry(g);
    g.shape("M-15 -272 L-34 -152 H-18 L15 -272 Z M-15 -272 L2 -152 H18 L15 -272 Z", { c: C.woodPale, s: C.wood, sh: [6, 0], w: 5.5, h: false });
    g.group("translate(0 10) rotate(-9)", bell);
  });
  vine(a, "M176 96 L160 190 L182 290 L164 392 L186 470", 4, 26);
  vine(a, "M640 120 L618 214 L636 300 L620 380", 9, 24);
  vine(a, "M250 60 L330 40 L420 44 L520 40 L600 74", 12, 22);
  tower(a, 210, 640, 0.86, 31, { heads: [[-250, -40, 90], [-110, -56, 84], [40, -40, 92], [-190, 20, 110], [-30, 26, 100], [130, 10, 90]] });
  tower(a, 600, 640, 0.86, 17, { heads: [[-120, -40, 84], [30, -62, 92], [180, -34, 96], [-50, 20, 100], [100, 26, 110], [250, 30, 90]] });
  return a;
}

// --------------------------------------------------------------- 4 Water 7

export function locomotive(a) {
  const steel = { c: "#3C6FA8", s: "#23446F" };
  // Cab behind, then the boiler face on.
  a.shape("M-128 -150 Q0 -196 128 -150 L122 60 H-122 Z", { c: C.red, s: C.redShade, sh: [24, 6], w: 7.5 });
  a.shape("M-150 -146 Q0 -204 150 -146 L144 -124 Q0 -178 -144 -124 Z", { c: C.straw, s: C.strawShade, sh: [0, 10], w: 6.5 });
  a.fill("M-108 -104 H-84 V-44 H-112 Z M108 -104 H84 V-44 H112 Z", INK);
  a.shape("M-36 -150 L-46 -250 Q-58 -262 -62 -280 H62 Q58 -262 46 -250 L36 -150 Z", { c: ["#2C2A33", INK], s: [INK, INK], sh: [22, 0], w: 6.5 });
  a.shape("M-68 -300 H68 L62 -276 H-62 Z", { c: C.straw, s: C.strawShade, sh: [12, 4], w: 6 });
  a.line("M-24 -236 L-18 -160", 6, { c: PAPER, ends: 0.1 });
  a.shape("M0 -150 a122 122 0 1 0 .1 0 Z", { ...steel, sh: [26, 20], w: 9 });
  a.shape("M0 -126 a98 98 0 1 0 .1 0 Z", { c: ["#5E93CB", PAPER], s: ["#3C6FA8", PAPER], sh: [22, 18], w: 6, h: { sh: [30, 24], a: 40, g: 8, w: 3, r: 0.5 } });
  let bolts = "";
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * Math.PI * 2;
    bolts += `M${Math.cos(t) * 110} ${-28 + Math.sin(t) * 110 - 5} a5 5 0 1 0 .1 0 Z`;
  }
  a.fill(bolts, INK);
  a.line("M-70 -28 H70 M0 -98 V42", 9, { ends: 0.7 });
  a.shape("M0 -64 a36 36 0 1 0 .1 0 Z", { c: C.straw, s: C.strawShade, sh: [8, 8], w: 6 });
  a.line("M0 -43 a15 15 0 1 0 .1 0 Z", 4);
  a.fill("M0 -34 a6 6 0 1 0 .1 0 Z", INK);
  // Lamp.
  a.shape("M-26 -160 H26 L30 -130 H-30 Z", { c: C.straw, s: C.strawShade, w: 5 });
  a.shape("M0 -200 a32 32 0 1 0 .1 0 Z", { c: "#FFF7C9", s: C.straw, sh: [8, 8], w: 7 });
  a.line("M-12 -176 q4 -10 14 -12", 5, { c: PAPER });
  // Buffer beam and cowcatcher.
  a.shape("M-168 76 H168 L160 122 H-160 Z", { c: C.red, s: C.redShade, sh: [0, 14], w: 7 });
  for (const x of [-116, 116]) {
    a.shape(`M${x} 70 a29 29 0 1 0 .1 0 Z`, { c: C.steel, s: C.steelShade, sh: [8, 8], w: 6 });
    a.fill(`M${x} 86 a13 13 0 1 0 .1 0 Z`, INK);
  }
  a.shape("M-146 122 H146 L196 214 Q0 246 -196 214 Z", { c: C.straw, s: C.strawShade, sh: [30, 0], w: 7.5, h: false });
  a.fill([-112, -72, -32, 32, 72, 112].map((x) => `M${x - 14} 130 H${x + 14} L${x * 1.36 + 16} 214 H${x * 1.36 - 17} Z`).join(""), INK);
}

function water7(color) {
  const a = page(color, "#8AD3F0");
  a.focus(400, 270, 260, 240, 110, { seed: 14, w: 10, c: [PAPER, INK] });
  // Smoke streaming back over the train.
  tower(a, 560, 150, 0.52, 21, { heads: [[520, -60, 150], [380, -120, 130], [470, 60, 120], [230, -90, 116], [330, 20, 120], [110, -110, 96], [180, 0, 96], [20, -130, 74], [60, -50, 70], [-60, -120, 52], [-110, -92, 40]] });
  a.shape("M-20 430 H820 V700 H-20 Z", { c: [C.sea, INK], w: 6 });
  swells(a, 0, 800, 436, 520, 7, { c: [C.seaLight, PAPER], w: 5, rows: 5, l: 110 });
  a.group("translate(388 330) rotate(-4) scale(1.06)", locomotive);
  a.shape("M-20 660 V600 Q120 560 250 596 Q400 540 540 598 Q680 560 820 596 V660 Z", { c: C.sea, s: C.seaDeep, sh: [0, -26], w: 7, h: false });
  foam(a, [[70, 580], [120, 530], [190, 500], [250, 530], [300, 580]], 18, 36, 4, { w: 6 });
  foam(a, [[480, 580], [540, 530], [610, 500], [680, 530], [740, 580]], 18, 36, 7, { w: 6 });
  foam(a, [[250, 612], [330, 590], [420, 586], [520, 606]], 13, 26, 9, { w: 5.5 });
  a.spray(210, 500, 15, 50, 230, 195, 262, { size: 10, w: 4.5, seed: 3 });
  a.spray(590, 500, 15, 50, 230, 278, 345, { size: 10, w: 4.5, seed: 8 });
  return a;
}

// --------------------------------------------------------- 5 Thriller Bark

export function mansion(a, { lit = "#FFE27A", wall = ["#3A2E6E", INK], roof = [INK, INK], rim = ["#8E78CF", PAPER] } = {}) {
  const house = (d, k = 1) => a.shape(d, { c: wall, s: [C.night, INK], sh: [16 * k, 0], w: 6, line: INK });
  const cap = (d) => {
    a.shape(d, { c: roof, w: 6 });
  };
  house("M-190 170 L-176 -20 L-96 -26 L-92 170 Z");
  house("M96 170 L92 30 L188 24 L200 170 Z");
  house("M-104 170 L-96 -70 L92 -78 L104 170 Z");
  house("M-40 -70 L-30 -196 L40 -200 L46 -72 Z", 0.7);
  cap("M-212 -8 L-150 -150 L-128 -176 L-110 -146 L-74 -14 Q-140 -36 -212 -8 Z");
  cap("M76 44 L138 -56 L152 -78 L164 -54 L216 38 Q150 14 76 44 Z");
  cap("M-124 -58 L-60 -128 L62 -134 L122 -64 Q0 -96 -124 -58 Z");
  cap("M-58 -186 L-10 -330 L6 -372 L16 -328 L64 -190 Q0 -218 -58 -186 Z");
  a.line("M-128 -176 l-8 -34 M152 -78 l10 -30 M6 -372 l-6 -34 M-10 -392 h16", 5, { ends: 0.4 });
  a.line("M-196 -20 L-146 -132 M-108 -66 L-54 -120 M-46 -196 L-6 -312 M92 34 L142 -48", 5, { c: rim, ends: 0.1 });
  if (!a.color) a.line("M-176 -10 L-188 160 M-98 -56 L-104 160 M-34 -180 L-40 -80 M94 44 L98 160", 4, { c: PAPER, ends: 0.2 });
  const win = [[-138, 40, 26, 50], [-138, 120, 26, 46], [-52, 30, 28, 58], [52, 26, 28, 58], [4, -116, 24, 50], [144, 100, 26, 48], [-52, 120, 26, 46], [52, 120, 26, 46]];
  for (const [x, y, w, h] of win) {
    a.fill(arch(x, y, w, h), [lit, PAPER]);
    a.line(`M${x} ${y}V${y - h} M${x - w / 2} ${y - h * 0.4}H${x + w / 2}`, 3.4, { ends: 0.7 });
  }
  a.fill(arch(0, 170, 48, 92), [lit, PAPER]);
  a.line("M0 170 V80", 4, { ends: 0.7 });
}

const bat = (a, x, y, s, rot, c) => a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => g.fill("M0 -10 L6 -22 L12 -10 C26 -26 52 -30 74 -18 C62 -14 58 -4 60 8 C48 0 40 4 36 14 C28 4 20 6 12 16 L0 28 L-12 16 C-20 6 -28 4 -36 14 C-40 4 -48 0 -60 8 C-58 -4 -62 -14 -74 -18 C-52 -30 -26 -26 -12 -10 L-6 -22 Z", c));

function bareTree(a, x, y, s, flip, c, w = 1) {
  const r = rng(x + 3);
  let d = "";
  const grow = (x0, y0, ang, len, wd, n) => {
    const bend = (r() - 0.5) * 50;
    const x1 = x0 + Math.cos(ang * deg) * len;
    const y1 = y0 + Math.sin(ang * deg) * len;
    const mx = (x0 + x1) / 2 + Math.cos((ang + 90) * deg) * bend * 0.25;
    const my = (y0 + y1) / 2 + Math.sin((ang + 90) * deg) * bend * 0.25;
    const nx = -Math.sin(ang * deg);
    const ny = Math.cos(ang * deg);
    const wn = wd * 0.62;
    d += poly([[x0 + nx * wd, y0 + ny * wd], [mx + nx * (wd + wn) * 0.5, my + ny * (wd + wn) * 0.5], [x1 + nx * wn, y1 + ny * wn], [x1 - nx * wn, y1 - ny * wn], [mx - nx * (wd + wn) * 0.5, my - ny * (wd + wn) * 0.5], [x0 - nx * wd, y0 - ny * wd]]);
    if (!n) return;
    grow(x1, y1, ang - 14 - r() * 34, len * (0.66 + r() * 0.16), wn, n - 1);
    grow(x1, y1, ang + 14 + r() * 34, len * (0.62 + r() * 0.16), wn * 0.9, n - 1);
  };
  a.group(`translate(${x} ${y}) scale(${s * flip} ${s})`, () => {
    grow(0, 0, -98, 130, 17 * w, 5);
    a.raw(`<path d="${d}" fill="${a.tone(c)}"/>`);
  });
}

function thrillerBark(color) {
  const a = page(color, ["#2B2560", INK]);
  a.fill("M0 0 H800 V120 Q560 170 380 130 T0 150 Z", ["#1C1A4A", INK]);
  a.shape("M440 30 a222 222 0 1 0 .1 0 Z", { c: ["#FFF0A6", PAPER], s: ["#F2C94C", PAPER], sh: [34, 26], w: 0, h: { sh: [40, 30], a: 40, g: 10, w: 3.6, r: 0.5 } });
  a.line("M330 150 a34 26 0 1 0 .1 0 M560 180 a22 18 0 1 0 .1 0 M600 260 a40 30 0 1 0 .1 0 M300 280 a18 14 0 1 0 .1 0", 4.5, { c: ["#D9A93A", INK], ends: 0.1 });
  const mist = (y, seed, c) => {
    const r = rng(seed);
    let d = "";
    for (let i = 0; i < 9; i++) {
      const x = r() * 760 - 60;
      const L = 120 + r() * 240;
      const yy = y + (r() - 0.5) * 60;
      const t = 6 + r() * 9;
      d += `M${x} ${yy}Q${x + L / 2} ${yy - t} ${x + L} ${yy}Q${x + L / 2} ${yy + t} ${x} ${yy}Z`;
    }
    a.fill(d, c);
  };
  mist(110, 5, ["#443A86", PAPER]);
  a.group("translate(420 372) rotate(-3) scale(1.02)", (g) => mansion(g));
  a.shape("M-20 700 V560 C120 520 250 530 360 540 C520 528 660 520 820 572 V700 Z", { c: ["#241F52", INK], w: 7, line: [INK, INK] });
  a.line("M0 556 C120 524 250 532 360 544 C520 532 660 524 800 566", 5, { c: ["#6C5BB8", PAPER], ends: 0.3 });
  const grave = (x, y, s, rot, cross) => a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (g) => {
    g.shape(cross ? "M-9 0 V-54 H-32 V-72 H-9 V-100 H9 V-72 H32 V-54 H9 V0 Z" : "M-30 0 V-58 C-30 -92 30 -92 30 -58 V0 Z", { c: ["#9C93C9", PAPER], s: ["#5D5296", PAPER], sh: [10, 0], w: 5 });
    if (!cross) g.line("M-14 -50 H14 M-14 -36 H10 M-8 -62 H8", 3.6, { ends: 0.5 });
  });
  grave(120, 592, 1, -8, false);
  grave(214, 600, 0.9, 7, true);
  grave(640, 598, 1.05, 9, false);
  grave(566, 604, 0.75, -10, true);
  bareTree(a, 60, 610, 1.15, 1, [INK, PAPER], 1.4);
  if (!color) bareTree(a, 60, 610, 1.15, 1, INK, 0.62);
  bareTree(a, 752, 610, 0.95, -1, [INK, PAPER], 1.4);
  if (!color) bareTree(a, 752, 610, 0.95, -1, INK, 0.62);
  bat(a, 250, 120, 0.9, -12, INK);
  bat(a, 560, 96, 0.62, 14, INK);
  bat(a, 330, 210, 0.5, 8, INK);
  if (color) bat(a, 128, 190, 0.8, 10, INK);
  else bat(a, 128, 190, 0.8, 10, PAPER);
  mist(616, 8, ["#7D6CC4", PAPER]);
  return a;
}

// ------------------------------------------------------------ 6 Summit War

// The air itself cracking, like a struck pane of glass.
export function cracks(a, R, seed, { c = PAPER, w = 9, spokes = 15 } = {}) {
  const r = rng(seed);
  const arms = [];
  for (let i = 0; i < spokes; i++) {
    const ang = ((i + (r() - 0.5) * 0.6) / spokes) * Math.PI * 2;
    const pts = [[0, 0]];
    const len = R * (0.62 + r() * 0.5);
    let off = 0;
    for (let k = 1; k <= 7; k++) {
      const t = k / 7;
      off = clamp(off + (r() - 0.5) * 0.18, -0.2, 0.2);
      pts.push([Math.cos(ang + off) * len * t, Math.sin(ang + off) * len * t]);
    }
    arms.push(pts);
  }
  // Shards between the arms, tinted so the pane looks broken into facets.
  const tint = a.color ? ["#BFE6FA", "#FFFFFF", "#8CCBEE", "#E8F7FE"] : [PAPER, PAPER, PAPER, INK];
  arms.forEach((pts, i) => {
    const next = arms[(i + 1) % spokes];
    for (let k = 0; k < 4; k++) if (r() < 0.42) a.fill(poly([pts[k], pts[k + 1], next[k + 1], next[k]]), [tint[Math.floor(r() * 4)], tint[Math.floor(r() * 4)]]);
  });
  let body = "";
  arms.forEach((pts, i) => {
    const left = [];
    const right = [];
    pts.forEach(([x, y], k) => {
      const t = k / (pts.length - 1);
      const [nx, ny] = [-y / (Math.hypot(x, y) || 1), x / (Math.hypot(x, y) || 1)];
      const h = lerp(w, 0.4, t);
      left.push([x + nx * h, y + ny * h]);
      right.push([x - nx * h, y - ny * h]);
    });
    body += poly([...left.slice(1), ...right.slice(1).reverse()]);
    const next = arms[(i + 1) % spokes];
    for (const k of [1, 2, 3, 5]) {
      if (r() < 0.24) continue;
      const [ax, ay] = pts[k];
      const [bx, by] = next[k];
      const mx = (ax + bx) / 2 + (r() - 0.5) * 16;
      const my = (ay + by) / 2 + (r() - 0.5) * 16;
      const h = w * lerp(0.55, 0.14, k / 6);
      body += poly([[ax, ay - h], [mx, my - h], [bx, by - h], [bx, by + h], [mx, my + h], [ax, ay + h]]);
    }
  });
  return body && a.fill(body, c);
}

export function fortress(a, k = 1) {
  const wall = { c: ["#8C97AB", PAPER], s: ["#5A6580", PAPER] };
  const roof = { c: C.red, s: C.redShade };
  const block = (d, sh = 24) => a.shape(d, { ...wall, sh: [sh, 0], w: 7 * k });
  const crenel = (x0, x1, y, n) => {
    const s = (x1 - x0) / (n * 2 - 1);
    let d = `M${x0} ${y}`;
    for (let i = 0; i < n; i++) d += `v-20h${s}v20${i < n - 1 ? `h${s}` : ""}`;
    a.shape(`${d}V${y + 20}H${x0}Z`, { ...wall, sh: [0, -6], w: 5.5 * k, h: false });
  };
  const hall = (x, y, w, h) => {
    a.shape(`M${x - w / 2 - 26} ${y} Q${x} ${y - 18} ${x + w / 2 + 26} ${y} L${x + w / 2 - 6} ${y - h} H${x - w / 2 + 6} Z`, { ...roof, sh: [0, 14], w: 6.5 * k });
    let t = "";
    for (let i = 1; i < 8; i++) t += `M${lerp(x - w / 2 + 6, x + w / 2 - 6, i / 8)} ${y - h}L${lerp(x - w / 2 - 26, x + w / 2 + 26, i / 8)} ${y - 8}`;
    a.line(t, 3.4 * k, { ends: 0.5 });
  };
  block("M-70 -40 L-62 -150 H62 L70 -40 Z", 20);
  hall(0, -146, 130, 52);
  block("M-122 60 L-112 -46 H112 L122 60 Z", 28);
  hall(0, -44, 226, 46);
  block("M-250 170 L-240 40 H240 L250 170 Z", 40);
  for (const x of [-216, 216]) {
    block(`M${x - 40} 170 L${x - 34} -40 H${x + 34} L${x + 40} 170 Z`, 20);
    crenel(x - 42, x + 42, -34, 4);
  }
  crenel(-172, 172, 48, 11);
  a.fill([-84, -40, 40, 84].map((x) => arch(x, 14, 16, 34)).join("") + [-36, 0, 36].map((x) => arch(x, -72, 14, 34)).join("") + [-216, 216].map((x) => arch(x, 44, 18, 40)).join(""), INK);
  a.fill(arch(0, 170, 76, 92), INK);
  a.line("M-34 168 V96 M-12 168 V82 M12 168 V82 M34 168 V96 M-36 130 H36 M-38 150 H38", 4 * k, { c: PAPER, ends: 0.7 });
  a.line("M-190 104 h26 M-150 128 h30 M-120 96 h22 M96 118 h30 M140 98 h26 M150 142 h24 M-96 146 h20", 3.4 * k, { ends: 0.3 });
}

function summitWar(color) {
  const a = page(color, ["#17356B", INK]);
  a.rays(400, 210, 26, ["#1F4686", INK], { seed: 5, duty: 0.7 });
  a.fill("M0 330 Q120 300 240 336 T480 322 T800 330 V640 H0 Z", ["#C73A22", INK]);
  a.fill("M0 420 Q160 380 330 424 T800 410 V640 H0 Z", ["#F08A2C", INK]);
  if (!color) a.focus(400, 210, 150, 130, 150, { seed: 11, w: 13, c: PAPER, vary: 0.6 });
  a.group("translate(400 206)", (g) => {
    if (color) g.fill("M0 -118 L40 -50 L128 -76 L74 -4 L140 54 L50 44 L22 126 L-18 52 L-104 88 L-64 12 L-138 -38 L-46 -40 Z", ["#FFE9A8", PAPER]);
    cracks(g, 430, 9, { w: 14, c: PAPER });
    if (!color) cracks(g, 430, 9, { w: 4, c: INK });
  });
  a.group("translate(400 440) scale(1.08)", (g) => fortress(g));
  // Ice breaking up in front of the walls.
  const r = rng(4);
  a.fill("M0 604 H800 V640 H0 Z", ["#0E4C86", INK]);
  for (let i = 0; i < 17; i++) {
    const x = (i * 53) % 840 - 10;
    const y = 640 - r() * 26;
    const h = 50 + r() * 80;
    const w = 44 + r() * 46;
    const lean = (r() - 0.5) * 50;
    const top = [[x + lean - w * 0.2, y - h], [x + lean + w * 0.35, y - h * 0.82]];
    a.shape(poly([[x - w * 0.8, y + 20], [x - w * 0.5, y - h * 0.4], ...top, [x + w * 0.8, y - h * 0.3], [x + w, y + 20]]), { c: ["#D9F1FC", PAPER], s: ["#7FC1E6", PAPER], sh: [w * 0.5, 6], w: 6, h: false });
    a.line(`M${top[0][0]} ${top[0][1]}L${x + w * 0.1} ${y - h * 0.3}L${x + w * 0.2} ${y + 20}`, 3.6, { ends: 0.3 });
    if (!color) a.hatch(poly([[x + w * 0.1, y - h * 0.3], top[1], [x + w * 0.8, y - h * 0.3], [x + w, y + 20], [x + w * 0.2, y + 20]]), { all: true, a: 70, g: 7, w: 2.6, seed: i });
  }
  return a;
}

export { Art, C, H, INK, PAPER, W, arch, bat, deg, eastBlue, alabasta, skypiea, water7, thrillerBark, summitWar, onion, page, vine, wave, foam, tower, gull, mirror, skull, swells, noise1 };
