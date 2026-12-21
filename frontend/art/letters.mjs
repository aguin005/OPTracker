// Lettering: the title and the sound effects. Letters start as font outlines,
// then get bent, thickened, outlined and given a block shadow like hand-cut
// manga lettering. Everything ends up as plain shapes, so the app never has
// to load these fonts.
import { readFileSync } from "node:fs";
import opentype from "opentype.js";
import { INK, PAPER, bounds, flatten, lerp, noise1, poly } from "./ink.mjs";
import { C } from "./parts.mjs";

const load = (file) => {
  const buffer = readFileSync(new URL(`./fonts/${file}`, import.meta.url));
  return opentype.parse(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
};
const FONTS = {
  title: load("holtwood-one-sc-latin-400-normal.woff"),
  brush: load("reggae-one-japanese-400-normal.woff"),
  block: load("dela-gothic-one-japanese-400-normal.woff"),
};

// Each character as a list of outlines, with its own box, at 100 units tall.
function letters(font, text) {
  const f = FONTS[font];
  let x = 0;
  return [...text].map((ch, i) => {
    const glyph = f.charToGlyph(ch);
    const next = text[i + 1] && f.charToGlyph(text[i + 1]);
    const k = 100 / f.unitsPerEm;
    const pts = flatten(glyph.getPath(0, 0, 100).toPathData(2)).map((p) => densify(p.pts));
    const adv = (glyph.advanceWidth + (next ? f.getKerningValue(glyph, next) : 0)) * k;
    const letter = { ch, x, adv, pts };
    x += adv;
    return letter;
  });
}

// Long straight edges need points along them before they can bend.
function densify(pts, step = 6) {
  const out = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    for (let k = 0; k < n; k++) out.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]);
  });
  return out;
}

const pathOf = (shapes) => shapes.map((pts) => poly(pts)).join("");

// Outline, block shadow and face, as SVG. `depth` is how far the shadow goes.
function block(d, { fill, w = 5, halo = 0, depth = [0, 0], haloColor = PAPER }) {
  const [dx, dy] = depth;
  const n = Math.max(1, Math.round(Math.hypot(dx, dy) / 2.5));
  const join = `stroke-linejoin="round"`;
  let s = "";
  const at = (i) => `translate(${((dx * i) / n).toFixed(2)} ${((dy * i) / n).toFixed(2)})`;
  if (halo) for (const i of dx || dy ? [0, n * 0.5, n] : [0]) s += `<use href="#l" transform="${at(i)}" fill="${haloColor}" stroke="${haloColor}" stroke-width="${(w + halo) * 2}" ${join}/>`;
  for (let i = n; i >= 0; i--) s += `<use href="#l" transform="${at(i)}" fill="${INK}" stroke="${INK}" stroke-width="${w * 2}" ${join}/>`;
  return `<defs><path id="l" d="${d}"/></defs>${s}<path d="${d}" fill="${fill}"/>`;
}

function frame(d, pad, inner) {
  const b = bounds(flatten(d));
  const [x0, y0, x1, y1] = Array.isArray(b) ? b : [b.x0, b.y0, b.x1, b.y1];
  const v = [x0 - pad[0], y0 - pad[1], x1 - x0 + pad[0] + pad[2], y1 - y0 + pad[1] + pad[3]].map((n) => Math.round(n));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(" ")}" width="${v[2]}" height="${v[3]}">${inner}</svg>`;
}

// Sound effects march along a line, swelling or shrinking as they go, each
// character knocked a little off its neighbour.
export function sfx(text, { font = "brush", from = 0.75, to = 1.25, slope = -0.12, slant = -0.22, tilt = 7, seed = 1, gap = 0.9, fill = PAPER, w = 6, halo = 5, depth = [5, 6], tall = 1.12 } = {}) {
  const chars = letters(font, text);
  const n = Math.max(1, chars.length - 1);
  const shapes = [];
  let x = 0;
  chars.forEach((c, i) => {
    const small = "ァィゥェォッャュョ".includes(c.ch);
    const s = lerp(from, to, i / n) * (1 + noise1(i * 1.7, seed) * 0.08);
    const a = ((noise1(i * 2.3, seed + 5) * tilt) * Math.PI) / 180;
    const base = x * slope + noise1(i * 1.9, seed + 9) * 7;
    const adv = c.adv * s * gap * (c.ch === "ー" ? 1 : small ? 0.86 : 1);
    for (const pts of c.pts) {
      shapes.push(pts.map(([px, py]) => {
        let u = (px - c.adv / 2) * s;
        let v = (py + 38) * s * tall;
        u += v * slant;
        [u, v] = [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];
        return [x + adv / 2 + u, base + v];
      }));
    }
    x += adv;
  });
  const d = pathOf(shapes);
  const p = w + halo + 2;
  return frame(d, [p, p, p + depth[0], p + depth[1]], block(d, { fill, w, halo, depth }));
}

// The title: two heavy lines, the first bowed like a sail full of wind.
export function title() {
  const place = (text, width, fn) => {
    const chars = letters("title", text);
    const total = chars.at(-1).x + chars.at(-1).adv;
    const k = width / total;
    return chars.flatMap((c) => c.pts.map((pts) => pts.map(([px, py]) => fn(((c.x + px) * k) / width, (py * k) / (72 * k), k))));
  };
  // u runs 0 to 1 across the line, v from 0 at the baseline to -1 at the top.
  const W = 860;
  const top = place("ONE PIECE", W, (u, v) => {
    const q = u * 2 - 1;
    const h = 176 + 46 * q * q;
    const base = 214 - 26 * q * q;
    return [u * W + v * -10, base + v * h];
  });
  const low = place("TRACKER", 500, (u, v) => {
    const q = u * 2 - 1;
    return [180 + u * 500 + v * -7, 354 - 22 * q * q + v * 76];
  });
  const dTop = pathOf(top);
  const dLow = pathOf(low);
  const face = `<clipPath id="f"><path d="${dTop}"/></clipPath>`;
  // Two flat tones and a streak of light, cut the way a colourist would.
  let edge = "M-20 400V150";
  for (let i = 0; i <= 12; i++) edge += `Q${-20 + i * 78 + 20} ${122 + noise1(i, 3) * 16} ${-20 + (i + 1) * 78} ${142 + noise1(i + 0.5, 4) * 10}`;
  const tones = `${face}<g clip-path="url(#f)"><path d="M-20-40H900V400H-20Z" fill="${C.straw}"/><path d="${edge}V400Z" fill="#F58A1F"/><path d="${edge}V400Z" fill="${C.red}" transform="translate(0 40)"/><path d="M-20 34Q430-22 900 34V46Q430-6 -20 50Z" fill="#FFF1B8"/></g>`;
  const ribbon = "M116 252 Q430 318 744 252 L752 350 Q430 414 108 350 Z";
  const tailL = "M150 276 L44 246 L78 300 L34 350 L150 372 Z";
  const tailR = "M710 276 L816 246 L782 300 L826 350 L710 372 Z";
  const st = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
  const under = `<g stroke="${PAPER}" stroke-width="30" stroke-linejoin="round" fill="${PAPER}"><path d="${tailL}"/><path d="${tailR}"/><path d="${ribbon}"/></g>
<path d="${tailL}${tailR}" fill="${C.redShade}" ${st(11)}/><path d="M116 340 L150 372 L150 300Z M744 340 L710 372 L710 300Z" fill="${INK}"/>
<path d="${ribbon}" fill="${C.red}" ${st(12)}/><path d="M112 326 Q430 392 748 326 L752 350 Q430 414 108 350 Z" fill="${C.redShade}"/><path d="${ribbon}" fill="none" ${st(7)}/>`;
  const main = block(dTop, { fill: C.straw, w: 9, halo: 9, depth: [8, 15] });
  const sub = `<path d="${dLow}" transform="translate(3 5)" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${dLow}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${dLow}" fill="${PAPER}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-34 -62 940 490" width="940" height="490">${under}${main}${tones}${sub}</svg>`;
}

export const SFX = {
  "east-blue": ["ザザーン", { from: 0.8, to: 1.3, slope: -0.1, seed: 2 }],
  alabasta: ["ゴオオ", { from: 0.9, to: 1.35, slope: 0.1, seed: 4, font: "block" }],
  skypiea: ["ゴロゴロ", { from: 1.2, to: 0.85, slope: 0.12, seed: 6 }],
  water7: ["ザバァ", { from: 1.3, to: 0.9, slope: -0.08, seed: 8 }],
  "thriller-bark": ["ヒュードロドロ", { from: 0.8, to: 1.1, slope: 0.06, seed: 10, tilt: 12 }],
  "summit-war": ["ドドドド", { from: 1.35, to: 0.75, slope: -0.14, seed: 12, font: "block" }],
  "fishman-island": ["ゴボゴボ", { from: 0.8, to: 1.15, slope: -0.18, seed: 14 }],
  dressrosa: ["ワアアア", { from: 0.85, to: 1.3, slope: -0.14, seed: 16 }],
  "whole-cake": ["パクパク", { from: 1, to: 1.12, slope: -0.05, seed: 18, tilt: 12 }],
  wano: ["ドドド", { from: 0.8, to: 1.3, slope: 0.1, seed: 20 }],
  egghead: ["ピピピ", { from: 0.8, to: 1.2, slope: -0.16, seed: 22 }],
  elbaf: ["ズシン", { from: 1.35, to: 0.95, slope: 0.08, seed: 24, font: "block" }],
};
// The big one, for marking an episode, and the one for clearing an arc.
export const don = () => sfx("ドン!!", { font: "block", from: 1.15, to: 1.35, slope: -0.1, slant: -0.24, tilt: 5, seed: 3, fill: C.red, w: 8, halo: 6, depth: [9, 11], gap: 0.86 });
export const dodon = () => sfx("ドドン!!", { font: "block", from: 0.9, to: 1.4, slope: -0.12, slant: -0.24, tilt: 5, seed: 7, fill: C.straw, w: 8, halo: 6, depth: [9, 11], gap: 0.86 });
export const tsuzuku = () => sfx("つづく", { from: 1.1, to: 0.95, slope: 0.02, slant: -0.12, tilt: 4, seed: 5, gap: 0.96 });
