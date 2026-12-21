// The picture on the bookshelf: one long drawing cut into 38 spines, the way
// real collected volumes line up. A little ship on the first spines, a sea
// serpent all the way along, and its head rearing up over the last ones.
import { sideShip } from "./arcs2.mjs";
import { foam, gull, swells, tower } from "./hero.mjs";
import { Art, INK, PAPER, lerp, noise1, poly } from "./ink.mjs";
import { C } from "./parts.mjs";

const W = 2280;
const H = 420;
const SEA = 306;
const skin = { c: "#2FA08C", s: "#14695F" };
const belly = ["#F7DFA0", PAPER];
const fin = { c: C.red, s: C.redShade };

// A loop of the serpent standing out of the water.
function coil(a, cx, R, T, seed) {
  const top = SEA + 30;
  const arc = (r, x0, x1) => `A${r} ${r * 1.08} 0 0 ${x1 > x0 ? 1 : 0} ${x1} ${top}`;
  // Spines down its back.
  for (let i = 1; i < 12; i++) {
    const t = Math.PI * (1 - i / 12);
    const L = T * (0.42 + 0.3 * Math.sin((i / 12) * Math.PI));
    const [x, y] = [cx + Math.cos(t) * R, top - Math.sin(t) * R * 1.08];
    const [ux, uy] = [Math.cos(t - 0.5), -Math.sin(t - 0.5)];
    const [px, py] = [-Math.sin(t) * T * 0.24, -Math.cos(t) * T * 0.24];
    a.shape(poly([[x - px, y - py], [x + ux * L, y + uy * L], [x + px, y + py]]), { ...fin, sh: [4, 4], w: 5, h: false });
  }
  const d = `M${cx - R} ${top} ${arc(R, cx - R, cx + R)} L${cx + R - T} ${top} ${arc(R - T, cx + R - T, cx - R + T)} Z`;
  a.shape(d, {
    ...skin, sh: [T * 0.2, T * 0.3], w: 8, seed, h: { sh: [T * 0.24, T * 0.3], a: 60, g: 9, w: 3.4, r: 0.5 },
    inner: (g) => {
      const r = R - T * 0.68;
      g.fill(`M${cx - r} ${top} ${arc(r, cx - r, cx + r)} L${cx + R - T - 9} ${top} ${arc(R - T - 9, cx + R - T - 9, cx - R + T + 9)} Z`, belly);
      g.line(`M${cx - r} ${top} ${arc(r, cx - r, cx + r)}`, 5, { ends: 0.7 });
      let ribs = "";
      let scales = "";
      for (let i = 1; i < R / 5; i++) {
        const t = Math.PI * (i / (R / 5));
        const [c, s] = [Math.cos(t), Math.sin(t) * 1.08];
        ribs += `M${cx + c * r} ${top - s * r}L${cx + c * (R - T)} ${top - s * (R - T)}`;
      }
      for (const [k, off] of [[0.16, 0], [0.32, 0.5], [0.48, 0]]) {
        for (let i = 1; i < R / 9; i++) {
          const t = Math.PI * ((i + off) / (R / 9));
          const q = R - T * k;
          const [x0, y0] = [cx + Math.cos(t - 0.055) * q, top - Math.sin(t - 0.055) * q * 1.08];
          const [x1, y1] = [cx + Math.cos(t + 0.055) * q, top - Math.sin(t + 0.055) * q * 1.08];
          const [xm, ym] = [cx + Math.cos(t) * (q - T * 0.13), top - Math.sin(t) * (q - T * 0.13) * 1.08];
          scales += `M${x0} ${y0}Q${xm} ${ym} ${x1} ${y1}`;
        }
      }
      g.line(ribs, 3.4, { ends: 0.4 });
      g.line(scales, 3.4, { ends: 0.2 });
    },
  });
}

function head(a) {
  // Neck, rising out of the sea.
  const back = [[330, 340], [352, 250], [330, 160], [262, 86], [206, 44]];
  back.slice(0, 4).forEach(([x, y], i) => {
    const [x1, y1] = back[i + 1];
    for (const k of [0.2, 0.7]) {
      const [px, py] = [lerp(x, x1, k), lerp(y, y1, k)];
      a.shape(poly([[px - 16, py + 24], [px + 60, py - 20], [px - 4, py - 26]]), { ...fin, sh: [4, 6], w: 6, h: false });
    }
  });
  a.shape("M196 40 C290 70 372 170 346 350 H170 C214 280 204 236 128 206 Z", {
    ...skin, sh: [30, 10], w: 9, h: { sh: [36, 10], a: 50, g: 10, w: 3.8, r: 0.5 },
    inner: (g) => {
      g.fill("M120 196 C212 230 226 286 176 352 H226 C262 290 254 222 150 184 Z", belly);
      g.line("M136 192 C250 226 258 296 226 352 M200 220 L176 232 M226 240 L200 256 M240 266 L208 280 M242 294 L204 306 M238 322 L194 330", 4.5, { ends: 0.4 });
      g.line("M262 130 q14 0 18 14 M290 166 q14 2 16 16 M270 172 q14 0 18 14 M300 206 q12 4 14 18 M284 220 q12 2 16 16 M306 250 q12 4 12 18 M288 264 q12 4 14 16 M304 292 q10 4 10 16", 4, { ends: 0.2 });
    },
  });
  // Frill behind the jaw.
  a.shape("M150 128 L250 40 L228 98 L286 92 L242 134 L290 158 L228 170 L250 216 L160 186 Z", { ...fin, sh: [6, 12], w: 7.5, h: false });
  a.line("M166 138 L228 72 M172 146 L256 104 M174 156 L258 150 M170 168 L226 194", 4, { ends: 0.15 });
  // Horns.
  a.shape("M120 40 C130 -6 170 -44 236 -58 C204 -28 190 2 180 46 Z", { c: C.cream, s: C.creamShade, sh: [8, 6], w: 7.5 });
  a.line("M140 12 L176 24 M154 -12 L188 0 M178 -32 L202 -22", 4, { ends: 0.2 });
  // Mouth, tongue, jaws and teeth.
  a.fill("M-100 140 L60 156 L150 176 L120 220 L-60 226 Z", ["#5B0F16", INK]);
  a.shape("M110 214 C60 178 0 182 -44 200 C-20 214 30 222 100 226 Z", { c: C.pink, s: C.pinkShade, sh: [2, 8], w: 5.5, h: false });
  const teeth = (list, dy) => list.map(([x, y, w, h]) => `M${x - w} ${y}L${x + dy * 2} ${y + h * dy}L${x + w} ${y + 3}Z`).join("");
  const T1 = [[-104, 142, 11, 34], [-72, 144, 10, 26], [-42, 148, 10, 30], [-12, 150, 9, 24], [16, 152, 9, 28], [44, 156, 8, 20]];
  const T2 = [[-66, 222, 10, 32], [-34, 224, 9, 24], [-4, 224, 9, 28], [26, 222, 8, 20], [54, 220, 8, 24]];
  a.shape(teeth(T1, 1), { c: PAPER, w: 4.5, h: false });
  a.shape("M160 178 C130 214 60 226 -20 216 C-58 214 -88 222 -98 238 C-88 262 -44 270 4 266 C84 270 170 250 206 200 Z", { ...skin, sh: [6, 20], w: 8.5, h: { sh: [6, 18], a: 74, g: 9, w: 3.4 } });
  a.shape(teeth(T2, -1), { c: PAPER, w: 4.5, h: false });
  a.shape("M214 78 C178 24 126 14 88 38 C62 34 44 48 22 64 C-20 70 -70 78 -102 92 C-126 86 -144 100 -140 120 C-142 140 -124 150 -102 146 L60 160 C104 164 140 176 164 196 C196 178 222 130 214 78 Z", { ...skin, sh: [10, 26], w: 9, h: { sh: [8, 24], a: 70, g: 9.5, w: 3.6, r: 0.5 } });
  a.line("M20 66 C0 84 -40 96 -70 98 M44 58 C40 70 34 78 24 84 M-60 116 C-20 122 40 126 92 146 M150 60 q12 2 16 14 M168 92 q12 2 14 16 M140 88 q12 2 14 14 M156 122 q12 4 12 16 M124 116 q10 2 14 12", 4.4, { ends: 0.15 });
  a.fill("M-116 104 C-104 98 -96 104 -98 112 C-104 116 -116 114 -116 104 Z", INK);
  a.fill("M34 82 C58 66 92 66 116 86 C96 106 60 108 34 82 Z", INK);
  a.fill("M48 84 C64 76 88 76 104 88 C88 98 64 98 48 84 Z", [C.straw, PAPER]);
  a.fill("M76 76 L82 88 L76 99 L70 88 Z", INK);
  a.line("M22 66 C52 48 98 50 128 76", 11, { ends: 0.2 });
  // Whiskers.
  a.line("M-118 142 C-170 160 -190 210 -150 262 M-96 148 C-130 190 -130 240 -180 290", 9, { ends: 0.06 });
}

export function mural(color) {
  const a = new Art(W, H, { color, bg: C.sky });
  a.fill(`M0 150 Q400 120 800 152 T1600 140 T${W} 150 V${H} H0 Z`, "#7FCBEF");
  a.fill(`M0 220 Q400 200 800 224 T1600 214 T${W} 220 V${H} H0 Z`, C.skyPale);
  tower(a, 330, 330, 0.62, 4);
  tower(a, 830, 340, 0.44, 9, { flip: -1 });
  tower(a, 1300, 330, 0.6, 14);
  tower(a, 1720, 340, 0.5, 19, { flip: -1 });
  for (const [x, y, s, t] of [[80, 60, 0.5, -8], [170, 100, 0.36, 10], [560, 60, 0.5, 8], [1060, 50, 0.5, -10], [1140, 90, 0.36, 6], [1560, 50, 0.5, 12], [1840, 70, 0.4, -8]]) gull(a, x, y, s, t);
  a.shape(`M-20 ${SEA} H${W + 20} V${H + 40} H-20 Z`, { c: [C.sea, INK], w: 6 });
  swells(a, 0, W, SEA + 8, SEA + 50, 3, { c: [C.seaLight, PAPER], w: 4.5, rows: 3, l: 120 });
  a.group(`translate(118 ${SEA - 40}) rotate(-6) scale(.98)`, (g) => sideShip(g));
  // Tail first, then loops that grow toward the head.
  a.shape(`M330 ${SEA + 30} C330 250 300 220 340 170 C300 176 276 160 262 130 C300 140 330 134 352 112 C366 140 392 150 420 146 C404 172 380 184 372 200 C366 236 384 270 386 ${SEA + 30} Z`, { ...skin, sh: [14, 6], w: 7.5, h: { sh: [14, 6], a: 60, g: 9, w: 3.4 } });
  coil(a, 540, 104, 58, 2);
  coil(a, 836, 148, 78, 3);
  coil(a, 1200, 176, 92, 4);
  coil(a, 1600, 194, 104, 5);
  a.group(`translate(1990 78) scale(.95)`, head);
  // Waves in front.
  let d = `M-40 ${H + 40}V${SEA + 40}`;
  for (let x = -40, i = 0; x < W + 40; i++) {
    const L = 90 + (noise1(i, 6) + 1) * 40;
    d += `q${L * 0.3} ${-22 - noise1(i, 8) * 10} ${L * 0.62} -4q${L * 0.2} 14 ${L * 0.38} 6`;
    x += L;
  }
  a.shape(`${d}V${H + 40}Z`, { c: C.sea, s: C.seaDeep, sh: [0, -26], w: 7, h: false });
  if (!color) a.fill(`M0 ${H - 26} Q300 ${H - 44} 600 ${H - 26} T1200 ${H - 28} T1800 ${H - 24} T${W} ${H - 28} V${H} H0 Z`, INK);
  swells(a, 0, W, SEA + 66, H - 8, 8, { c: [C.seaLight, INK], w: 5, rows: 3, l: 130 });
  for (const [x, w] of [[110, 90], [360, 60], [440, 44], [640, 50], [690, 60], [984, 60], [1026, 66], [1376, 66], [1408, 66], [1794, 70], [2260, 90]]) foam(a, [[x - w, SEA + 50], [x, SEA + 34], [x + w, SEA + 50]], 12, 26, x, { w: 5.5 });
  return a;
}
