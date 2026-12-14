import { INK, PAPER, branches, burst, cPts, cumulus, curl, f, flicks, focusLines, gulls, hatchPoly, nib, orbShade, pen, penD, qPts, ringD, rng, seaPen, shade, skyLines, speedLines } from "./pen";

// The page's pen-and-ink illustrations, drawn to fit whatever size their
// panel turns out to be. Each returns the inside of an <svg>, and `p` is a
// prefix that keeps the ids of its patterns and clip paths unique.

// ---------- The splash at the top of the page ----------

// A ship under sail in front of a towering bank of cloud, open sea ruled in
// pen, and a curling black wave breaking in the foreground. Drawn on a
// 364 x 444 base and stretched sideways by keeping the ship to the right and
// the wave to the left, so it fills wide screens without distorting.
export function splash(w, h, p) {
  const k = h / 444;
  const horizon = 250 * k;
  const dx = w - 364 * k - (w > 600 ? w * 0.05 : 0);
  // The ship's stern sits just left of the kanji placard in the corner (52px
  // in from the edge on phones, 60px on wider screens). On wide screens it's
  // drawn a quarter bigger, and where the title crowds it (the narrowest
  // phones and small tablets) a little smaller, keeping its waterline.
  const ks = k * (w >= 700 ? 1.25 : w >= 592 ? 0.94 : Math.min(1, 0.82 + (w - 300) * 0.003));
  const sx = w - (w >= 592 ? 76 : 62) - 322 * ks;
  const sy = 300 * (k - ks);
  const at = (x, y) => [sx + x * ks, sy + y * ks];

  let s = `<defs>${shade(`${p}st`, { w: 0.7, step: 2, angle: 70 })}</defs>`;
  s += `<rect width="${f(w)}" height="${f(h)}" fill="${PAPER}"/>`;
  // A sky ruled in pen, thinning out toward the horizon.
  s += pen(skyLines(0, w, 0, 160 * k, 17, { step: 5.4 }), 0.8, { taper: [0.3, 0.35] });

  // Low clouds far off on the horizon, and on wide screens more between.
  s += `<g transform="scale(${f(k * 100) / 100})">`;
  s += cumulus([[52, 236, 10], [36, 243, 8], [68, 240, 9], [22, 248, 6], [50, 248, 8], [82, 247, 6]], { w: 1.15, step: 1.6, hw: 0.5, seed: 4 });
  if (w > 560) {
    const mx = (w * 0.42) / k;
    s += cumulus([[mx + 16, 232, 11], [mx, 240, 8], [mx + 34, 238, 9], [mx + 24, 246, 7], [mx + 48, 246, 6]], { w: 1.15, step: 1.6, hw: 0.5, seed: 9 });
  }
  s += `</g>`;

  // A towering bank of cumulus behind the ship.
  s += `<g transform="translate(${f(dx)} 0) scale(${f(k * 100) / 100})">`;
  s += cumulus(
    [
      [372, 118, 30], [340, 132, 24], [398, 150, 30], [314, 156, 20], [356, 160, 28], [292, 184, 18], [330, 186, 24],
      [384, 194, 30], [270, 214, 15], [306, 212, 22], [352, 220, 26], [400, 228, 24], [286, 238, 16], [326, 244, 20], [372, 248, 20],
    ],
    { w: 1.9, step: 2.2, hw: 0.72, band: 0.3, seed: 21 }
  );
  s += `</g>`;

  // The sea, with a gap left under the ship for its reflection.
  const [hx0, hy0] = at(176, 300);
  const [hx1] = at(312, 300);
  s += `<rect y="${f(horizon)}" width="${f(w)}" height="${f(h - horizon)}" fill="${PAPER}"/>`;
  s += pen(`M0 ${f(horizon)}H${f(w)}`, 1.3, { taper: [0.02, 0.02], wave: 0.25 });
  const skip = (x, y) => x > hx0 && x < hx1 && y > hy0 && y < hy0 + 34 * ks;
  s += `<path d="${seaPen(0, w, horizon, h, 7, { w1: 1.9, l1: 52, skip })}" fill="${INK}"/>`;

  s += `<g transform="translate(${f(sx)} ${f(sy)}) scale(${f(ks * 100) / 100})">`;
  s += `<g class="art-gulls">${pen(gulls([[146, 192, 1.25], [172, 176, 1], [126, 206, 0.75]]), 1.9, { taper: [0.5, 0.5], wave: 0.05 })}</g>`;
  s += `<g class="art-ship">${ship(p)}</g>`;
  s += `</g>`;

  // The curling black wave in the foreground.
  s += `<g transform="scale(${f(k * 100) / 100})">${wave()}</g>`;
  return s;
}

// A point on a quadratic curve, for lining things up along one.
const onQ = ([x0, y0], [x1, y1], [x2, y2], t) => [
  (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * x1 + t * t * x2,
  (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * y1 + t * t * y2,
];

// A shape painted out in paper and outlined with the pen.
const solid = (d, w = 1.8, opts = {}) => `<path d="${d}" fill="${PAPER}"/>` + pen(d, w, { wave: 0.22, ...opts });

// Pale woodwork with an ink outline, for the ship's white carving: a wide
// pen stroke in ink with a narrower one in paper down its middle.
const carved = (d, w = 2.2, taper = [0.12, 0.2]) => pen(d, w + 2.6, { taper, min: 0.45, wave: 0.08 }) + pen(d, w, { taper, min: 0.2, wave: 0.05, color: PAPER });

// A small caravel heading left: a sheep's head with a curled horn for a
// figurehead, curling white ribs along the hull, a cannon at the bow, a
// lookout on a wrapped main mast under a draped sail, a striped sail on the
// rear mast, and a little orchard on deck. Drawn on the splash's 364 x 444
// base, facing the wave, lit from the upper left.
function ship(p) {
  let s = "";
  const deck = [[178, 254], [240, 268], [308, 248]];
  const rail = [[182, 238], [246, 254], [308, 234]];

  // Its reflection, broken up by the swell.
  const rr = rng(44);
  let refl = "";
  for (let y = 306; y < 336; y += 2.6 + (y - 306) * 0.12) {
    const fade = (y - 306) / 30;
    for (let x = 186 + rr() * 8; x < 300 - fade * 30; x += 6 + rr() * 10 + fade * 12) {
      const l = 4 + rr() * 14 * (1 - fade * 0.6);
      refl += `M${f(x)} ${f(y)}h${f(l)}`;
    }
  }
  s += pen(refl, 1.7, { taper: [0.3, 0.4] });
  s += pen("M182 308 q-14 4 -30 3 M300 306 q18 3 36 1 M306 312 q22 4 48 1", 1.4, { taper: [0.2, 0.7] });

  // Stays and shrouds behind everything, ratlines across the shrouds.
  s += pen("M246 106 L180 250 M246 106 L304 246 M246 110 L292 186 M292 186 L310 238", 0.75, { taper: [0.1, 0.1], wave: 0.3 });
  let rat = "M240 134 L212 250 M245 134 L222 250 M251 134 L276 248 M256 134 L286 248";
  for (let t = 0.12; t < 0.97; t += 0.11) {
    rat += `M${f(240 - 28 * t)} ${f(134 + 116 * t)}L${f(245 - 23 * t)} ${f(134 + 116 * t)}`;
    rat += `M${f(251 + 25 * t)} ${f(134 + 114 * t)}L${f(256 + 30 * t)} ${f(134 + 114 * t)}`;
  }
  s += pen(rat, 0.7, { taper: [0.15, 0.15] });

  // Rear mast with a pennant, and its striped sail on a slanted yard.
  s += pen("M294 250 V178", 2.6, { taper: [0.05, 0.05], min: 0.6 }) + `<path d="M294 178 q7 0 14 3.5 q-6 0.5 -14 3.5 z" fill="${INK}"/>`;
  const sail = "M279 204 L319 191 Q318 210 315 228 Q300 233 285 238 Q281 222 279 204 Z";
  s += `<path d="${sail}" fill="${PAPER}"/>`;
  for (const [a, b] of [[0.14, 0.32], [0.5, 0.68], [0.86, 1]]) {
    const top = (t) => [279 + 40 * t, 204 - 13 * t];
    const foot = (t) => [285 + 30 * t, 238 - 10 * t];
    const [p1, p2, p3, p4] = [top(a), top(b), foot(b), foot(a)];
    s += `<path d="M${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}L${f(p3[0])} ${f(p3[1])}L${f(p4[0])} ${f(p4[1])}Z" fill="url(#${p}st)"/>`;
    s += pen(`M${f(p1[0])} ${f(p1[1])}L${f(p4[0])} ${f(p4[1])}M${f(p2[0])} ${f(p2[1])}L${f(p3[0])} ${f(p3[1])}`, 0.8, { taper: [0.2, 0.2] });
  }
  s += `<path d="${flicks([[316, 194], [316.5, 212], [314, 228]], -1, 0.15, 7, 1.8, 0.7, 3)}" fill="${INK}"/>`;
  s += pen(sail, 1.6);
  s += pen("M276 204 L322 189", 2.1, { taper: [0.08, 0.15] });

  // Main mast, wrapped in bands and shaded down its right side.
  s += pen("M246 262 V104", 3.6, { taper: [0.03, 0.03], min: 0.7 });
  s += `<path d="M247.2 110 V260 h0.9 V110 z" fill="${PAPER}" opacity="0.9"/>`;
  s += pen("M243 176 l7 -4 M243 182 l7 -4 M243 222 l7 -4 M243 228 l7 -4", 1.2, { taper: [0.2, 0.2] });

  // The lookout basket, and the flag streaming off the masthead.
  s += solid("M235 122 H257 L255 135 H237 Z", 1.6);
  s += pen("M236 127 H256 M241 122 V135 M246 122 V135 M251 122 V135", 0.8, { taper: [0.1, 0.1] });
  s += `<path d="${flicks([[251.5, 128], [251.5, 134]], 1, 0, 3, 1.2, 0.6, 9)}" fill="${INK}"/>`;
  s += `<path d="M247 96 Q256 92 263 95 Q268 97 275 94 L272 101 L276 105 Q268 108 262 106 Q254 104 247 111 Z" fill="${INK}"/>`;
  s += `<circle cx="259" cy="100.5" r="3" fill="${PAPER}"/><path d="M254 106 L264 109 M264 105.6 L254 109.2" stroke="${PAPER}" stroke-width="1.2" stroke-linecap="round"/><path d="M257.8 100.3 h0.1 M260.3 100.3 h0.1" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>`;

  // The main sail, hanging loose from a slanted yard: shaded under the yard
  // and down the far side of each fold.
  const main = "M200 163 C202 181 205 196 211 207 Q231 200 250 211 Q270 197 291 194 C292 175 293 158 294 143 Z";
  s += `<path d="${main}" fill="${PAPER}"/>`;
  let sh = flicks(qPts([203, 162], [248, 152], [292, 143], 16), 0.08, 1, 9, 2, 0.75, 5, { vary: 0.7 });
  sh += flicks(qPts([222, 159], [224, 181], [229, 204], 10), 1, 0.05, 10, 2.1, 0.7, 6, { vary: 0.65 });
  sh += flicks(qPts([246, 154], [248, 178], [250, 209], 10), 1, 0.05, 11, 2.1, 0.7, 7, { vary: 0.65 });
  sh += flicks(qPts([270, 149], [271, 171], [273, 199], 10), 1, 0.05, 10, 2.1, 0.7, 8, { vary: 0.65 });
  sh += flicks(qPts([293, 146], [292, 170], [290.5, 193], 10), -1, 0.1, 6, 1.7, 0.7, 9, { vary: 0.5 });
  s += `<path d="${sh}" fill="${INK}"/>`;
  s += pen("M222 159 Q224 181 229 204 M246 154 Q248 178 250 209 M270 149 Q271 171 273 199", 1, { taper: [0.15, 0.6] });
  s += pen("M207 188 q20 -3 36 3 M259 184 q14 -4 28 -3", 0.7, { taper: [0.4, 0.4] });
  s += pen(main, 1.8, { wave: 0.3 });
  s += pen("M193 165.5 L301 140.5", 3, { taper: [0.06, 0.1], min: 0.5 });

  // A small orchard of round trees on the deck, hung with fruit.
  s += cumulus([[262, 236, 7], [281, 233, 7], [271, 229, 8], [289, 238, 5]], { w: 1.4, step: 1.3, hw: 0.5, band: 0.6, seed: 31 });
  s += [[265.5, 231], [276, 225.5], [284.5, 229.5], [269, 236.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${PAPER}" stroke="${INK}" stroke-width="0.8"/>`).join("");

  // The hull: pale planks shaded toward the waterline, the gaps of the rail
  // inked solid, and a black band below the wale studded with rivets.
  const hull = "M178 254 Q240 268 308 248 L306 276 Q302 296 290 304 L206 304 Q186 296 181 278 Q178 266 178 254 Z";
  s += `<path d="${hull}" fill="${PAPER}"/>`;
  let grain = "";
  const gr = rng(12);
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const y0 = 254 + t * 29;
    const y1 = 268 + t * 23;
    const y2 = 248 + t * 33;
    const dense = 0.25 + t * 0.75;
    for (let u = gr() * 0.08; u < 0.98; u += 0.05 + gr() * 0.14 * (1.2 - dense)) {
      const l = 0.03 + gr() * 0.1 * dense;
      if (gr() > dense) continue;
      const P = (v) => onQ([179 + t * 2, y0], [240, y1], [307 - t * 2, y2], Math.min(0.99, v));
      const [ax, ay] = P(u);
      const [bx, by] = P(u + l);
      grain += `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}`;
    }
  }
  s += pen(grain, 0.75, { taper: [0.3, 0.4] });
  s += pen("M179 266 Q240 276 307 261 M180 274 Q240 283 306 270", 1, { taper: [0.08, 0.15] });
  s += `<path d="M181 283 Q240 291 305 281 L303 290 Q298 300 290 304 L206 304 Q190 298 181 283 Z" fill="${INK}"/>`;
  s += pen("M186 286.5 Q240 294 300 285", 0.8, { taper: [0.3, 0.6], color: PAPER });
  let rivets = "";
  for (let x = 196; x < 300; x += 9) rivets += `M${x} ${f(295 - (x - 196) * 0.03)}h0.1`;
  s += `<path d="${rivets}" stroke="${PAPER}" stroke-width="1.7" stroke-linecap="round"/>`;
  s += `<circle cx="292" cy="268" r="3.4" fill="${INK}"/><circle cx="292" cy="268" r="2" fill="${PAPER}"/><path d="M291 266.6 a1.6 1.6 0 0 1 2.4 0.6" stroke="${INK}" stroke-width="0.8" fill="none"/>`;
  s += pen(hull, 2.1, { wave: 0.3 });
  s += pen("M206 304 L290 304 Q302 296 306 276", 1.4, { taper: [0.1, 0.4] });

  // The rail: solid black between the deck and the rail, crossed by pale posts.
  const gap = [];
  for (let t = 0; t <= 1.0001; t += 0.05) gap.push(onQ(...rail, t));
  for (let t = 1; t >= -0.0001; t -= 0.05) gap.push(onQ(...deck, t));
  s += `<path d="M${gap.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z" fill="${INK}"/>`;
  let posts = "";
  for (let t = 0.05; t < 0.97; t += 0.065) {
    const [xr, yr] = onQ(...rail, t);
    const [xd, yd] = onQ(...deck, t);
    posts += `M${f(xr)} ${f(yr)}L${f(xd)} ${f(yd)}`;
  }
  s += pen(posts, 1.7, { taper: [0.05, 0.05], min: 0.6, color: PAPER });

  // White ribs curling up over the rail.
  for (const t of [0.2, 0.47, 0.75]) {
    const [x, y] = onQ(...deck, t);
    s += carved(`M${f(x + 1)} ${f(y - 14)}Q${f(x - 7)} ${f(y + 6)} ${f(x + 3)} ${f(y + 26)}`, 2.8, [0.05, 0.5]);
    s += carved(curl(x + 5, y - 18, 5, Math.PI * 0.9, 1.05, 1, 22), 1.9, [0.4, 0.05]);
  }
  s += carved(`M${rail[0].join(" ")}Q${rail[1].join(" ")} ${rail[2].join(" ")}`, 2.1, [0.04, 0.04]);
  s += carved(curl(310, 230, 6, Math.PI * 1.1, 1.1, -1, 22), 1.9, [0.4, 0.05]);

  // A cannon poking out of the bow.
  s += `<path d="M186 262 L168 263 Q165 268 168 273 L186 272 Z" fill="${INK}"/>`;
  s += pen("M184 264.6 L170 265.2", 0.9, { color: PAPER, taper: [0.2, 0.5] });
  s += `<ellipse cx="167.5" cy="268" rx="2.4" ry="4.8" fill="${INK}"/><ellipse cx="167.2" cy="268" rx="1" ry="2.6" fill="${PAPER}" opacity="0.8"/>`;

  // The figurehead: a sheep's head on a curving neck, with a curled horn.
  s += carved("M190 258 C179 255 171 246 166 233", 11, [0.02, 0.02]);
  s += pen("M189 262 C178 259 169 250 163.5 238", 1.2, { taper: [0.2, 0.3] });
  s += pen("M170 251 L181 243 M167.5 246 L177.5 238.5", 1.2, { taper: [0.2, 0.2] });
  const head = "M140 224 Q138 207 155 204 Q173 204 174 220 Q174 236 157 238 Q142 238 140 224 Z";
  s += `<path d="${head}" fill="${PAPER}"/>`;
  s += `<path d="${orbShade(157, 221, 16.5, { lx: -0.7, ly: -0.7, lit: 0.8, angle: 50, step: 1.6, w: 0.55, cut: 0.1, seed: 5 })}" fill="${INK}"/>`;
  s += pen(head, 2, { wave: 0.25 });
  s += pen("M148 205.5 q2 -3 5 -1.5 q2 -3 5 -0.5 q3 -2 5 1", 1, { taper: [0.3, 0.3] });
  s += `<circle cx="150.5" cy="216.5" r="3.1" fill="${INK}"/><circle cx="149.6" cy="215.5" r="1" fill="${PAPER}"/>`;
  s += pen("M146 211.5 q3 -2.2 6.5 -0.6", 1, { taper: [0.3, 0.5] });
  s += pen("M142 228 q4.5 3.5 9.5 1.5", 1.4, { taper: [0.2, 0.3] }) + `<circle cx="142.6" cy="222.5" r="0.9" fill="${INK}"/>`;
  s += `<circle cx="171" cy="211" r="8.8" fill="${PAPER}"/>`;
  s += `<path d="${orbShade(171, 211, 8.8, { lx: -0.6, ly: -0.8, lit: 0.72, angle: 40, step: 1.4, w: 0.5, seed: 8 })}" fill="${INK}"/>`;
  s += pen(curl(171, 211, 7.6, -Math.PI / 2, 1.6, 1, 34), 1.5, { taper: [0.05, 0.6] });
  s += pen(`M179.8 211 A8.8 8.8 0 1 1 179.6 209.6`, 1.9, { taper: [0.05, 0.05] });

  // Spray thrown up at the bow.
  const spray = "M172 306 q4 -16 12 -8 q2 -12 10 -5 q4 -10 10 0 q5 -6 8 4 q8 2 4 10 Z";
  s += solid(spray, 1.5);
  s += pen("M178 302 q3 -5 7 -2 M190 300 q3 -6 7 -2 M201 301 q3 -4 6 -1", 0.7, { taper: [0.3, 0.3] });
  s += [[178, 290, 1.7], [170, 296, 1.3], [166, 302, 1], [188, 285, 1.3], [161, 296, 0.8], [196, 288, 0.9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`).join("");
  return s;
}

// The great wave breaking in the foreground: a black body streaked with
// pale lines that follow its curl, a lip of foam clawing forward, and spray.
function wave() {
  const body = "M0 444 V360 C26 336 70 324 108 332 C142 340 160 366 146 388 C136 402 116 404 108 392 C122 388 126 372 114 364 C98 354 72 362 64 384 C54 412 80 432 128 430 C176 428 210 414 252 418 C300 422 336 434 364 444 Z";
  let s = `<path d="${body}" fill="${INK}"/>`;
  s += pen(
    "M6 372 C30 352 64 342 96 346 C118 349 132 362 134 378 M4 388 C26 366 54 356 84 356 M8 408 C22 388 38 378 58 372 M14 428 C24 410 34 400 46 392 M146 418 C180 410 214 406 250 410 M168 428 C204 422 246 421 292 428 M76 416 C88 424 104 426 120 425",
    1.6,
    { color: PAPER, taper: [0.15, 0.6], wave: 0.25 }
  );
  s += pen("M20 398 C34 380 52 370 74 366 M118 412 C140 410 158 404 170 400 M220 430 C250 428 280 430 312 436", 0.9, { color: PAPER, taper: [0.3, 0.5] });
  // Claws of foam along the lip, reaching forward and down.
  const lip = cPts([60, 330], [92, 324], [130, 334], [150, 364], 9);
  lip.forEach(([x, y], i) => {
    if (i === 0) return;
    const L = 9 + (i % 3) * 3;
    const a = 0.2 + i * 0.16;
    const tx = x + Math.cos(a) * L;
    const ty = y + Math.sin(a) * L;
    const d = `M${f(x - 3)} ${f(y - 4)}Q${f(x + Math.cos(a - 0.9) * L)} ${f(y + Math.sin(a - 0.9) * L - 3)} ${f(tx)} ${f(ty)}`;
    s += pen(d, 5.4, { taper: [0.02, 0.95], min: 0.15, wave: 0.05 }) + pen(d, 3, { taper: [0.02, 0.95], min: 0.05, wave: 0.05, color: PAPER });
  });
  s += solid("M100 331 q8 -11 15 -2 q4 -9 11 -1 q6 -6 9 4 q7 -2 6 8 q-10 -3 -17 -2 q-10 -7 -24 -7 Z", 1.5);
  s += [[118, 318, 1.8], [132, 321, 1.4], [146, 329, 1.2], [108, 320, 1.1], [156, 342, 1.4], [161, 352, 0.9], [126, 312, 0.8], [140, 316, 0.7]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`)
    .join("");
  return s;
}

// ---------- One small scene per arc ----------
// Each is drawn 164 units tall and W units wide, whatever W the panel needs,
// lit from the upper left.

const blot = (d, color = INK) => (d ? `<path d="${d}" fill="${color}"/>` : "");
const pts = (list) => "M" + list.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
const ground = (W) => `<rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
const skyPen = (W, y1, seed, step = 5.2, w = 0.75) => pen(skyLines(0, W, 0, y1, seed, { step }), w, { taper: [0.3, 0.35] });
// A stretch of open sea from the horizon at y down to the bottom.
const seaFrom = (W, y, seed, opts = {}) =>
  `<rect y="${f(y)}" width="${f(W)}" height="${f(164 - y)}" fill="${PAPER}"/>` +
  pen(`M0 ${f(y)}H${f(W)}`, 1.1, { taper: [0.02, 0.02], wave: 0.2 }) +
  blot(seaPen(0, W, y, 166, seed, { w1: 1.4, l1: 30, g0: 1.9, g1: 6.5, l0: 7, ...opts }));
// Pen rays round a point, heaviest where they leave it.
const rays = (cx, cy, r0, r1, n, seed, w = 1.2) => {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.1;
    const l = r1 * (i % 2 ? 0.7 + r() * 0.15 : 0.95 + r() * 0.1);
    d += nib([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * (r0 + l) * 0.5 + Math.cos(a) * r0 * 0.5, cy + Math.sin(a) * (r0 + l) * 0.5 + Math.sin(a) * r0 * 0.5], [cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l)]], w, { taper: [0.05, 0.9], seed: i });
  }
  return blot(d);
};
// A reflection: short level strokes under something floating, thinning out.
const reflect = (x0, x1, y, depth, seed, w = 1.2) => {
  const r = rng(seed);
  let d = "";
  for (let yy = y; yy < y + depth; yy += 2.2 + (yy - y) * 0.12) {
    const t = (yy - y) / depth;
    for (let x = x0 + r() * 4; x < x1 - t * (x1 - x0) * 0.3; x += 4 + r() * 7 + t * 8) {
      const l = 2 + r() * 8 * (1 - t * 0.6);
      d += nib([[x, yy], [x + l / 2, yy + 0.2], [x + l, yy]], w * (1 - t * 0.5), { taper: [0.3, 0.4], seed: Math.round(x * 3 + yy) });
    }
  }
  return blot(d);
};

// A calm sea at home: a lighthouse on a headland, a sloop under sail, the
// sun up over a few clouds on the horizon.
function eastBlue(W) {
  const hz = 98;
  let s = ground(W) + skyPen(W, 74, 3, 5.4);
  const sx = W * 0.72;
  s += `<circle cx="${f(sx)}" cy="38" r="24" fill="${PAPER}"/>` + blot(ringD(sx, 38, 12.5, 12.5, 1.6)) + rays(sx, 38, 16, 7, 18, 4, 1.4);
  s += cumulus([[W * 0.5, 88, 9], [W * 0.5 - 13, 92, 7], [W * 0.5 + 12, 91, 7], [W * 0.5 - 22, 95, 5], [W * 0.5 + 22, 95, 5]], { w: 1.2, step: 1.5, hw: 0.5, seed: 7 });
  s += cumulus([[W - 14, 86, 11], [W - 30, 91, 8], [W - 2, 92, 8], [W - 42, 95, 5]], { w: 1.3, step: 1.6, hw: 0.55, seed: 8 });
  s += seaFrom(W, hz, 3);

  // The headland and its lighthouse.
  const cw = Math.max(44, W * 0.27);
  const cliff = [[-2, 62], [cw * 0.25, 58], [cw * 0.5, 61], [cw * 0.68, 68], [cw * 0.8, 79], [cw * 0.95, 88], [cw + 8, hz + 2], [-2, hz + 2]];
  s += `<path d="${pts(cliff)}" fill="${PAPER}"/>`;
  const face = [[cw * 0.5, 61], [cw * 0.68, 68], [cw * 0.8, 79], [cw * 0.95, 88], [cw + 8, hz + 2], [cw * 0.35, hz + 2], [cw * 0.42, 74]];
  s += blot(hatchPoly(face, { angle: 72, step: 1.9, w: 0.7, seed: 2, heavy: "end" }));
  s += blot(hatchPoly([[-2, 84], [cw * 0.4, 80], [cw * 0.45, hz + 2], [-2, hz + 2]], { angle: 10, step: 2.6, w: 0.6, seed: 3, keep: (x, y) => (y - 80) / 20 }));
  s += pen(`M-2 62 L${f(cw * 0.25)} 58 Q${f(cw * 0.4)} 58 ${f(cw * 0.5)} 61 L${f(cw * 0.68)} 68 L${f(cw * 0.8)} 79 L${f(cw * 0.95)} 88 L${f(cw + 8)} ${hz + 2}`, 1.8, { taper: [0.02, 0.2] });
  s += pen(`M${f(cw * 0.55)} 66 l3 9 -2 6 M${f(cw * 0.72)} 75 l2 8 M${f(cw * 0.3)} 70 l6 2`, 0.9, { taper: [0.1, 0.6] });
  s += blot(flicks(qPts([0, 61], [cw * 0.25, 57], [cw * 0.48, 60.5], 10), 0.2, -1, 4, 2.2, 0.7, 5));
  const lx = cw * 0.3;
  s += solid(`M${f(lx - 4.5)} 59 L${f(lx - 3)} 30 H${f(lx + 3)} L${f(lx + 4.5)} 59 Z`, 1.4);
  s += blot(pts([[lx - 4.1, 52], [lx + 4.1, 52], [lx + 3.8, 46], [lx - 3.8, 46]]) + pts([[lx - 3.6, 40], [lx + 3.6, 40], [lx + 3.4, 35], [lx - 3.4, 35]]));
  s += blot(hatchPoly([[lx + 1, 30], [lx + 3, 30], [lx + 4.5, 59], [lx + 1.5, 59]], { angle: 88, step: 1.2, w: 0.5, seed: 4 }));
  s += solid(`M${f(lx - 3.5)} 30 V24 H${f(lx + 3.5)} V30 Z`, 1.2) + blot(pts([[lx - 4.5, 24], [lx + 4.5, 24], [lx, 18]]));
  s += pen(`M${f(lx + 5)} 26 L${f(lx + 22)} 22 M${f(lx + 5)} 28 L${f(lx + 22)} 32 M${f(lx - 5)} 26 L${f(lx - 16)} 23`, 0.8, { taper: [0.05, 0.9] });

  // The sloop, its reflection and its wake.
  const bx = W * 0.54;
  s += reflect(bx - 14, bx + 18, 121, 14, 5, 1.1);
  s += solid(`M${f(bx + 1)} 72 Q${f(bx + 15)} 88 ${f(bx + 20)} 110 L${f(bx + 1)} 110 Z`, 1.4);
  s += blot(flicks(qPts([bx + 2, 75], [bx + 2, 92], [bx + 2, 109], 8), 1, 0, 6, 1.6, 0.6, 9));
  s += pen(`M${f(bx + 4)} 84 q6 6 9 16`, 0.7, { taper: [0.4, 0.4] });
  s += solid(`M${f(bx - 1)} 76 Q${f(bx - 11)} 92 ${f(bx - 15)} 108 L${f(bx - 1)} 108 Z`, 1.3);
  s += blot(hatchPoly([[bx - 1, 80], [bx - 1, 108], [bx - 7, 108], [bx - 4, 92]], { angle: 80, step: 1.5, w: 0.5, seed: 10 }));
  s += pen(`M${f(bx)} 66 V113`, 1.6, { taper: [0.05, 0.05] }) + `<path d="M${f(bx)} 66 l8 2 -8 2.5 z" fill="${INK}"/>`;
  s += `<path d="M${f(bx - 17)} 111 L${f(bx + 20)} 111 L${f(bx + 14)} 119 Q${f(bx)} 121.5 ${f(bx - 12)} 119 Z" fill="${INK}"/>`;
  s += pen(`M${f(bx - 13)} 113.5 L${f(bx + 15)} 113.5`, 0.7, { color: PAPER, taper: [0.2, 0.5] });
  s += pen(`M${f(bx - 16)} 121 q-12 3 -24 2 M${f(bx + 18)} 120 q10 2 22 1`, 1.1, { taper: [0.1, 0.8] });
  s += pen(gulls([[W * 0.28, 34, 0.9], [W * 0.36, 26, 0.7], [W * 0.88, 62, 0.6]]), 1.4, { taper: [0.5, 0.5] });
  return s;
}

// The desert: a blazing sun, a walled palace on a far mesa, and dunes with
// knife-edged crests, ripples on the lit side and shadow on the lee.
function alabasta(W) {
  let s = ground(W);
  const cx = W * 0.3;
  s += skyPen(W, 40, 5, 6, 0.6);
  s += `<circle cx="${f(cx)}" cy="40" r="30" fill="${PAPER}"/>` + rays(cx, 40, 17, 13, 26, 2, 1.1) + blot(ringD(cx, 40, 13, 13, 1.7));
  s += pen(`M${f(W * 0.05)} 72 q10 -2 20 0 t20 0 M${f(W * 0.5)} 66 q8 -2 16 0 t16 0`, 0.6, { taper: [0.3, 0.3] });

  // A palace on a mesa, far off and drawn light.
  if (W > 150) {
    const px = W * 0.74;
    const mesa = [[px - 46, 92], [px - 36, 80], [px + 34, 80], [px + 48, 92]];
    s += `<path d="${pts(mesa)}" fill="${PAPER}"/>` + blot(hatchPoly([[px + 10, 80], [px + 34, 80], [px + 48, 92], [px + 20, 92]], { angle: 70, step: 1.6, w: 0.5, seed: 3 }));
    s += pen(`M${f(px - 46)} 92 L${f(px - 36)} 80 H${f(px + 34)} L${f(px + 48)} 92`, 1, { taper: [0.1, 0.1] });
    s += solid(`M${f(px - 22)} 80 V68 H${f(px + 22)} V80 Z`, 1);
    s += solid(`M${f(px - 10)} 68 Q${f(px - 10)} 52 ${f(px)} 48 Q${f(px + 10)} 52 ${f(px + 10)} 68 Z`, 1);
    s += pen(`M${f(px)} 48 V43`, 0.8);
    for (const tx of [px - 19, px + 19]) s += solid(`M${f(tx - 2.2)} 80 V54 H${f(tx + 2.2)} V80 Z`, 0.9) + blot(pts([[tx - 3, 54], [tx + 3, 54], [tx, 47]]));
    s += blot(hatchPoly([[px + 3, 50], [px + 10, 56], [px + 10, 68], [px + 3, 68]], { angle: 85, step: 1.2, w: 0.45, seed: 6 }));
    s += blot(`M${f(px - 14)} 80 v-5 a2 2 0 0 1 4 0 v5 Z M${f(px - 1.5)} 80 v-6 a1.8 1.8 0 0 1 3.6 0 v6 Z M${f(px + 10)} 80 v-5 a2 2 0 0 1 4 0 v5 Z`);
  }

  // Three ranks of dunes, back to front: a knife-edged crest, ripples
  // running along the windward side, and the lee side dropping into shadow.
  const dunes = [
    { peak: [W * 0.64, 90], l: 102, r: 98, depth: 10, w: 1.1, seed: 11 },
    { peak: [W * 0.28, 102], l: 114, r: 124, depth: 14, w: 1.6, seed: 12 },
    { peak: [W * 0.72, 124], l: 146, r: 140, depth: 18, w: 2.1, seed: 13 },
  ];
  for (const { peak, l, r: rb, depth, w, seed } of dunes) {
    const [px, py] = peak;
    const up = qPts([-4, l], [px * 0.55, l - (l - py) * 0.2], peak, 14);
    const down = qPts(peak, [px + (W - px) * 0.25, py + 2], [W + 4, rb], 12);
    const sil = up.concat(down.slice(1));
    s += `<path d="${pts(sil.concat([[W + 4, 166], [-4, 166]]))}" fill="${PAPER}"/>`;
    const lee = qPts(peak, [px + (W - px) * 0.2, py + depth * 0.9], [W + 4, rb + depth], 12);
    s += blot(hatchPoly(down.concat(lee.slice().reverse()), { angle: 62, step: 1.5, w: 0.7, seed, heavy: "start" }));
    const rr = rng(seed);
    let rip = "";
    for (let k = 1; k <= 4; k++) {
      const a0 = Math.floor(rr() * 4);
      const a1 = up.length - 2 - Math.floor(rr() * 4);
      rip += "M" + up.slice(a0, a1).map(([x, y], i) => `${f(x)} ${f(y + k * (3.4 + depth * 0.12) + Math.sin(i * 1.3 + k) * 0.6)}`).join("L");
    }
    s += pen(rip, 0.6, { taper: [0.4, 0.45] });
    s += pen("M" + sil.map(([x, y]) => `${f(x)} ${f(y)}`).join("L"), w, { taper: [0.1, 0.25] });
  }
  // Footprints wandering off toward the palace.
  let steps = "";
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const x = W * (0.86 - t * 0.3) + (i % 2 ? 2.5 : -2.5) * (1 - t);
    const y = 160 - t * 24;
    steps += `M${f(x - 1.4 * (1 - t * 0.6))} ${f(y)}a${f(1.4 * (1 - t * 0.6))} ${f(0.8 * (1 - t * 0.6))} 0 1 0 ${f(2.8 * (1 - t * 0.6))} 0a${f(1.4 * (1 - t * 0.6))} ${f(0.8 * (1 - t * 0.6))} 0 1 0 ${f(-2.8 * (1 - t * 0.6))} 0Z`;
  }
  s += blot(steps);
  return s;
}

// High above the clouds: a storm cracking open with lightning over a sea
// of cloud, and a little island of ruins riding on it.
function skyIsland(W) {
  let s = ground(W) + skyPen(W, 120, 9, 5.6, 0.7);
  // The storm: a black mass along the top, streaked with rain.
  const r = rng(4);
  let edge = `M${f(W * 0.3)} -2`;
  let x = W * 0.3;
  let y = 8;
  const bottom = [];
  while (x < W + 10) {
    const rr = 6 + r() * 8;
    bottom.push([x, y, rr]);
    x += rr * 1.3;
    y = 14 + r() * 16 + (x / W) * 10;
  }
  edge += bottom.map(([bx, by, rr]) => `Q${f(bx + rr * 0.65)} ${f(by + rr * 0.9)} ${f(bx + rr * 1.3)} ${f(by)}`).join("") + `L${f(W + 4)} -2Z`;
  s += `<path d="${edge}" fill="${INK}"/>`;
  let rain = "";
  for (let i = 0; i < Math.round(W / 5); i++) {
    const rx = W * 0.3 + r() * W * 0.75;
    const ry = r() * 22;
    rain += `M${f(rx)} ${f(ry)}l${f(-3 - r() * 2)} ${f(8 + r() * 8)}`;
  }
  s += pen(rain, 0.8, { color: PAPER, taper: [0.3, 0.6] });

  // The bolt, pale and edged in ink, with a fork.
  const lx = W - 46;
  const bolt = `M${f(lx + 16)} 18 L${f(lx + 2)} 54 L${f(lx + 12)} 54 L${f(lx - 6)} 92 L${f(lx + 4)} 92 L${f(lx - 14)} 136 L${f(lx + 18)} 82 L${f(lx + 8)} 82 L${f(lx + 26)} 46 L${f(lx + 16)} 46 L${f(lx + 28)} 18 Z`;
  s += `<path d="${bolt}" fill="${PAPER}"/>` + pen(bolt, 1.8, { wave: 0.1 });
  s += pen(`M${f(lx + 4)} 72 L${f(lx - 10)} 80 L${f(lx - 8)} 86 L${f(lx - 22)} 98`, 1.4, { taper: [0.05, 0.9] });
  s += blot(focusLines(lx + 2, 92, 26, 22, 36, 3, 90, 0.001, 0.003));

  // A little island of ruins riding the cloud sea.
  const ix = Math.max(36, W * 0.3);
  s += cumulus([[ix, 98, 12], [ix - 16, 102, 9], [ix + 16, 102, 10], [ix - 4, 106, 9], [ix + 6, 107, 8]], { w: 1.3, step: 1.6, hw: 0.55, seed: 6 });
  s += solid(`M${f(ix - 14)} 94 H${f(ix + 14)} V90 H${f(ix - 14)} Z`, 1);
  for (const cx of [ix - 10, ix - 3, ix + 4, ix + 11]) s += solid(`M${f(cx - 1.4)} 90 V74 H${f(cx + 1.4)} V90 Z`, 0.9);
  s += solid(`M${f(ix - 14)} 74 H${f(ix + 14)} L${f(ix)} 66 Z`, 1.1);
  s += blot(hatchPoly([[ix, 66], [ix + 14, 74], [ix + 1, 74]], { angle: 80, step: 1.1, w: 0.45, seed: 2 }));
  const tx = ix + 21;
  s += pen(`M${f(tx - 2)} 97 Q${f(tx - 3)} 84 ${f(tx + 2)} 74`, 1.6, { taper: [0.05, 0.3] });
  s += pen(`M${f(tx + 2)} 74 q6 -2 10 4 M${f(tx + 2)} 74 q7 -6 12 -3 M${f(tx + 2)} 74 q-6 -4 -11 0 M${f(tx + 2)} 74 q-5 1 -8 7 M${f(tx + 2)} 74 q1 -6 -2 -9`, 1.2, { taper: [0.1, 0.8] });

  // The sea of cloud.
  const lobes = [];
  const cr = rng(9);
  for (let cx = -10, i = 0; cx < W + 30; cx += 22 + cr() * 10, i++) lobes.push([cx, 128 + cr() * 8, 15 + cr() * 7]);
  for (let cx = 0; cx < W + 30; cx += 26 + cr() * 8) lobes.push([cx, 150 + cr() * 6, 17 + cr() * 6]);
  s += cumulus(lobes, { w: 1.8, step: 2, hw: 0.65, band: 0.3, seed: 12 });
  return s;
}

// The city of water seen down one of its canals: houses closing in toward a
// great fountain tower, a bridge across, and a gondola coming through.
function water7(W) {
  let s = ground(W) + skyPen(W, 60, 15, 5.6, 0.7);
  const vx = W * 0.5;
  const vy = 76;
  // The fountain tower on the far side of the city, throwing up water.
  s += pen(`M${f(vx - 2)} 70 Q${f(vx - 18)} 30 ${f(vx - 36)} 60 M${f(vx + 2)} 70 Q${f(vx + 18)} 30 ${f(vx + 36)} 60 M${f(vx)} 26 Q${f(vx - 10)} 14 ${f(vx - 24)} 34 M${f(vx)} 26 Q${f(vx + 10)} 14 ${f(vx + 24)} 34`, 1, { taper: [0.1, 0.8] });
  s += solid(`M${f(vx - 5)} 76 L${f(vx - 3)} 30 H${f(vx + 3)} L${f(vx + 5)} 76 Z`, 1.1) + blot(hatchPoly([[vx + 0.5, 30], [vx + 3, 30], [vx + 5, 76], [vx + 1, 76]], { angle: 88, step: 1, w: 0.4, seed: 1 }));
  s += solid(`M${f(vx - 6)} 30 H${f(vx + 6)} L${f(vx + 4)} 26 H${f(vx - 4)} Z`, 1);

  // Two rows of houses, each wall stepping back toward the vanishing point.
  const zs = [1, 0.66, 0.44, 0.29, 0.19];
  const row = (side) => {
    let out = "";
    const edge = side < 0 ? 0 : W;
    const at = (z, y0) => [vx + (edge - vx) * z, vy + (y0 - vy) * z];
    for (let i = 0; i < zs.length - 1; i++) {
      const [z0, z1] = [zs[i], zs[i + 1]];
      const top = [8, 22, 2, 16][(i + (side > 0 ? 1 : 0)) % 4];
      const A = at(z0, top);
      const B = at(z1, top);
      const C = at(z1, 150);
      const D = at(z0, 150);
      out += `<path d="${pts([A, B, C, D])}" fill="${PAPER}"/>`;
      if (side > 0) out += blot(hatchPoly([A, B, C, D], { angle: 90, step: 1.6, w: 0.5, seed: i + 20, keep: () => 0.9 }));
      // Windows in rows, and an arched door at the water.
      let win = "";
      for (let c = 0; c < 3; c++) {
        for (let rw = 0; rw < 3; rw++) {
          const u0 = 0.18 + c * 0.27;
          const u1 = u0 + 0.12;
          const v0 = 0.14 + rw * 0.2;
          const v1 = v0 + 0.1;
          const P = (u, v) => {
            const z = z0 + (z1 - z0) * u;
            const yy = top + (150 - top) * v;
            return at(z, yy);
          };
          win += pts([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]);
        }
      }
      out += blot(win);
      const dz = z0 + (z1 - z0) * 0.5;
      const [dxx, dyy] = at(dz, 150);
      out += blot(`M${f(dxx - 4 * dz)} ${f(dyy)} v${f(-12 * dz)} a${f(4 * dz)} ${f(4 * dz)} 0 0 1 ${f(8 * dz)} 0 v${f(12 * dz)} Z`);
      out += pen(`M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}L${f(C[0])} ${f(C[1])}M${f(A[0])} ${f(A[1])}L${f(D[0])} ${f(D[1])}`, 1.3 * z0 + 0.4, { taper: [0.05, 0.1] });
      // The roof edge, with tiles.
      const [Ax, Ay] = A;
      out += blot(pts([[Ax, Ay], [B[0], B[1]], [B[0], B[1] - 4 * z1], [Ax, Ay - 6 * z0]]));
    }
    return out;
  };
  s += row(-1) + row(1);

  // The canal: ripples and the houses' reflections.
  const canal = (x, y) => {
    const t = (y - vy) / (150 - vy);
    return y > vy + 4 && x > vx - (vx + 4) * t && x < vx + (W - vx + 4) * t;
  };
  s += `<path d="${pts([[vx - 4, vy + 4], [vx + 4, vy + 4], [W + 4, 152], [W + 4, 166], [-4, 166], [-4, 152]])}" fill="${PAPER}"/>`;
  s += blot(seaPen(0, W, vy + 4, 166, 6, { w1: 1.3, l1: 22, g0: 1.4, g1: 5, l0: 4, skip: (x, y) => !canal(x, y) }));
  s += blot(seaPen(0, W, 150, 166, 7, { w1: 1.3, l1: 26, g0: 1.6, g1: 4, l0: 10 }));
  s += pen(`M-4 152 L${f(vx - 4)} ${vy + 4} M${f(W + 4)} 152 L${f(vx + 4)} ${vy + 4}`, 1.2, { taper: [0.05, 0.6] });

  // A bridge across, partway down.
  const z = 0.44;
  const [bl] = [vx - vx * z];
  const br = vx + (W - vx) * z;
  const by = vy + (150 - vy) * z;
  s += `<path d="M${f(bl)} ${f(by - 14)} H${f(br)} V${f(by + 2)} Q${f(vx)} ${f(by - 12)} ${f(bl)} ${f(by + 2)} Z" fill="${PAPER}"/>`;
  s += blot(hatchPoly([[bl, by - 8], [br, by - 8], [br, by + 2], [vx, by - 8.5], [bl, by + 2]], { angle: 0, step: 1.5, w: 0.5, seed: 4, keep: (x, y) => (y < by - 6 ? 0 : 0.9) }));
  s += pen(`M${f(bl)} ${f(by - 14)} H${f(br)} M${f(bl)} ${f(by - 8)} H${f(br)} M${f(br)} ${f(by + 2)} Q${f(vx)} ${f(by - 12)} ${f(bl)} ${f(by + 2)}`, 1.1, { taper: [0.05, 0.05] });
  let bal = "";
  for (let xx = bl + 3; xx < br - 2; xx += 3.4) bal += `M${f(xx)} ${f(by - 14)}v5`;
  s += pen(bal, 0.7, { taper: [0.1, 0.1] });

  // A gondola sliding toward you.
  const gx = vx + W * 0.08;
  s += reflect(gx - 18, gx + 18, 145, 10, 8, 1);
  s += blot(`M${f(gx - 22)} 138 Q${f(gx - 26)} 130 ${f(gx - 24)} 126 Q${f(gx - 20)} 133 ${f(gx - 14)} 139 L${f(gx + 16)} 139 Q${f(gx + 22)} 136 ${f(gx + 24)} 132 L${f(gx + 22)} 141 Q${f(gx)} 146 ${f(gx - 16)} 143 Z`);
  s += pen(`M${f(gx - 12)} 140.5 H${f(gx + 16)}`, 0.7, { color: PAPER, taper: [0.2, 0.6] });
  s += pen(`M${f(gx + 10)} 139 L${f(gx + 20)} 108`, 1.1, { taper: [0.05, 0.3] });
  return s;
}

// A haunted island at night: a pale moon, a mansion of spires against the
// mist, dead trees lit along one edge, and gravestones on the hill.
function thrillerBark(W) {
  let s = `<rect width="${f(W)}" height="164" fill="${INK}"/>`;
  const r = rng(13);
  let stars = "";
  for (let i = 0; i < Math.round(W / 8); i++) stars += `M${f(r() * W)} ${f(r() * 70)}h0.1`;
  s += `<path d="${stars}" stroke="${PAPER}" stroke-width="${f(0.9)}" stroke-linecap="round"/>`;
  // The moon, its craters shaded in pen, and a faint ring.
  const mx = W - 42;
  s += `<circle cx="${f(mx)}" cy="40" r="23" fill="${PAPER}"/>`;
  s += blot(orbShade(mx, 40, 23, { lx: -1, ly: -0.3, lit: 0.86, angle: 70, step: 1.6, w: 0.55, seed: 3 }));
  for (const [cx, cy, cr] of [[mx - 8, 33, 4.5], [mx + 6, 46, 3.5], [mx - 2, 52, 2.4], [mx + 9, 30, 2.2]]) s += blot(ringD(cx, cy, cr, cr * 0.85, 0.7) + orbShade(cx, cy, cr, { lx: 0.6, ly: 0.8, lit: 0.6, step: 1, w: 0.4, seed: cx }));
  s += pen(`M${f(mx - 30)} 40 A30 30 0 0 1 ${f(mx + 30)} 40`, 0.6, { color: PAPER, taper: [0.4, 0.4] });
  // Mist lying along the horizon, ruled in pale strokes.
  let mist = "";
  for (let y = 92; y < 128; y += 2.2 + (y - 92) * 0.02) {
    for (let x = -4 + r() * 10; x < W; x += 8 + r() * 26) mist += `M${f(x)} ${f(y)}h${f(6 + r() * 30)}`;
  }
  s += pen(mist, 0.8, { color: PAPER, taper: [0.4, 0.4] });
  // The mansion, black against the mist.
  const hx = W * 0.5;
  let house = `M${f(hx - 30)} 124 V96 L${f(hx - 22)} 88 V70 L${f(hx - 18)} 52 L${f(hx - 14)} 70 V88 L${f(hx - 6)} 84 V74 L${f(hx)} 60 L${f(hx + 6)} 74 V84 L${f(hx + 16)} 90 V64 L${f(hx + 20)} 44 L${f(hx + 24)} 64 V92 L${f(hx + 32)} 98 V124 Z`;
  s += `<path d="${house}" fill="${INK}"/>` + pen(house, 1, { color: PAPER, wave: 0.2 });
  let lit = "";
  for (const [wx, wy] of [[hx - 18, 76], [hx - 2, 80], [hx + 18, 72], [hx + 18, 80], [hx - 24, 102], [hx + 2, 100], [hx + 24, 104]]) lit += `M${f(wx)} ${f(wy)}h3v4h-3z`;
  s += blot(lit, PAPER);
  // The hill, rimmed with moonlight, and its graves.
  const hill = `M-4 130 Q${f(W * 0.3)} 112 ${f(W * 0.6)} 124 T${f(W + 4)} 118 V168 H-4 Z`;
  s += `<path d="${hill}" fill="${INK}"/>` + pen(`M-4 130 Q${f(W * 0.3)} 112 ${f(W * 0.6)} 124 T${f(W + 4)} 118`, 1.2, { color: PAPER, taper: [0.1, 0.2] });
  for (const [gx, gy, cross] of [[W * 0.3, 122, 1], [W * 0.4, 123, 0], [W * 0.68, 125, 1], [W * 0.78, 121, 0]]) {
    s += cross ? pen(`M${f(gx)} ${gy} v-11 M${f(gx - 4)} ${gy - 8} h8`, 1.6, { color: PAPER, taper: [0.05, 0.1] }) : `<path d="M${f(gx - 3.5)} ${gy} v-7 a3.5 3.5 0 0 1 7 0 v7 z" fill="${INK}" stroke="${PAPER}" stroke-width="1"/>`;
  }
  // Dead trees at either side, each limb edged in light.
  for (const [tx, tw, sd, ang] of [[14, 6, 3, 8], [W - 18, 5, 8, -10]]) {
    s += blot(branches(tx + 0.8, 166, ang, 40, tw + 1.2, sd, { depth: 5, spread: 38, gnarl: 0.5 }), PAPER);
    s += blot(branches(tx, 166, ang, 40, tw, sd, { depth: 5, spread: 38, gnarl: 0.5 }));
  }
  // Bats crossing the moon.
  const bat = (x, y, k, c) =>
    `<path d="M${f(x)} ${f(y)} q${f(3 * k)} ${f(-4 * k)} ${f(7 * k)} ${f(-3 * k)} q${f(1 * k)} ${f(2 * k)} ${f(2.5 * k)} ${f(0.5 * k)} q${f(1.2 * k)} ${f(-2.2 * k)} ${f(2 * k)} ${f(-1.6 * k)} l${f(0.6 * k)} ${f(1.4 * k)} l${f(0.6 * k)} ${f(-1.4 * k)} q${f(0.8 * k)} ${f(-0.6 * k)} ${f(2 * k)} ${f(1.6 * k)} q${f(1.5 * k)} ${f(1.5 * k)} ${f(2.5 * k)} ${f(-0.5 * k)} q${f(4 * k)} ${f(-1 * k)} ${f(7 * k)} ${f(3 * k)} q${f(-4 * k)} ${f(-1 * k)} ${f(-6 * k)} ${f(3 * k)} q${f(-2 * k)} ${f(-2 * k)} ${f(-4.5 * k)} 0 q${f(-1.4 * k)} ${f(1.6 * k)} ${f(-2.2 * k)} ${f(2.6 * k)} q${f(-0.8 * k)} ${f(-1 * k)} ${f(-2.2 * k)} ${f(-2.6 * k)} q${f(-2.5 * k)} ${f(-2 * k)} ${f(-4.5 * k)} 0 q${f(-2 * k)} ${f(-4 * k)} ${f(-6 * k)} ${f(-3 * k)} Z" fill="${c}"/>`;
  s += bat(mx - 14, 38, 1.2, INK) + bat(mx + 4, 52, 0.8, INK) + bat(W * 0.36, 30, 0.9, PAPER) + bat(W * 0.22, 48, 0.6, PAPER);
  return s;
}

// The war at the summit: a fortress wall under a pillar of smoke and fire,
// rubble flung out of it, and focus lines dragging the eye to the blast.
function summitWar(W) {
  const c = W / 2;
  let s = ground(W);
  s += blot(focusLines(c, 70, 44, 40, 64, 21, Math.max(W, 200), 0.0015, 0.005));
  // The column of smoke and its spreading head.
  const lobes = [
    [c - 30, 30, 16], [c + 28, 28, 17], [c, 22, 20], [c - 16, 44, 15], [c + 16, 44, 16], [c - 40, 50, 12], [c + 42, 48, 12],
    [c - 8, 64, 13], [c + 10, 72, 12], [c - 10, 86, 13], [c + 8, 96, 14], [c - 16, 106, 13], [c + 20, 110, 13], [c - 30, 118, 12], [c + 34, 120, 11],
  ];
  s += cumulus(lobes, { w: 1.9, step: 1.5, hw: 0.8, band: 0.9, seed: 4 });
  // The flash at its root, with fire licking up out of it.
  const flash = burst(c, 118, 30, 14, 17, 7, 0.5);
  s += `<path d="${flash}" fill="${PAPER}"/>` + pen(flash, 1.3, { wave: 0.1, taper: [0.02, 0.02] });
  s += pen(`M${f(c - 14)} 116 q-2 -10 4 -16 q-1 7 3 9 M${f(c + 2)} 112 q-1 -12 6 -18 q-2 9 2 12 M${f(c + 14)} 116 q2 -8 -2 -13`, 1.3, { taper: [0.1, 0.9] });
  // Rubble thrown clear, each piece trailing a streak.
  const r = rng(8);
  let rubble = "";
  let streak = "";
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI * (0.1 + r() * 0.8);
    const dd = 34 + r() * W * 0.32;
    const x = c + Math.cos(a) * dd * 1.3;
    const y = 112 + Math.sin(a) * dd * 0.7;
    const sz = 1.4 + r() * 2.6;
    rubble += `M${f(x - sz)} ${f(y)}l${f(sz * 0.8)} ${f(-sz)}l${f(sz * 1.3)} ${f(sz * 0.3)}l${f(-sz * 0.4)} ${f(sz * 1.1)}Z`;
    streak += `M${f(x - Math.cos(a) * 3)} ${f(y - Math.sin(a) * 3)}L${f(x - Math.cos(a) * (9 + sz * 3))} ${f(y - Math.sin(a) * (9 + sz * 3))}`;
  }
  s += pen(streak, 1, { taper: [0.05, 0.9] }) + blot(rubble);
  // The fortress wall and towers, black, with light catching the tops.
  let wall = `M-4 136 H${f(W + 4)} V168 H-4 Z`;
  for (let x = 4; x < W; x += 13) wall += `M${f(x)} 136 v-6 h7 v6 Z`;
  for (const tx of [W * 0.14, W * 0.86]) wall += `M${f(tx - 9)} 136 V112 h18 V136 Z M${f(tx - 11)} 112 L${f(tx)} 96 L${f(tx + 11)} 112 Z`;
  s += `<path d="${wall}" fill="${INK}"/>`;
  s += pen(`M-4 136.6 H${f(W + 4)}`, 0.8, { color: PAPER, taper: [0.05, 0.05] });
  let bricks = "";
  for (let y = 142; y < 164; y += 6) for (let x = (y / 6) % 2 ? 0 : 7; x < W; x += 14) bricks += `M${f(x)} ${y}h10`;
  s += pen(bricks, 0.6, { color: PAPER, taper: [0.3, 0.3] });
  for (const tx of [W * 0.14, W * 0.86]) s += pen(`M${f(tx - 11)} 112 L${f(tx)} 96`, 0.8, { color: PAPER }) + `<path d="M${f(tx - 2)} 126 v-6 a2 2 0 0 1 4 0 v6 z" fill="${PAPER}"/>`;
  return s;
}

// Deep under the sea: light falling in shafts through the water, a city
// held in a great bubble, kelp and coral on the floor, and a school of fish.
function fishMan(W) {
  let s = ground(W);
  // The water darkens with depth, except where the shafts of light fall.
  const sx = W * 0.3;
  const shaft = (x, y) => {
    const a = Math.atan2(x - sx, y + 60);
    return [-0.34, -0.1, 0.14, 0.38].some((m) => Math.abs(a - m) < 0.05 + y * 0.0004);
  };
  const r = rng(5);
  let water = "";
  for (let y = 2; y < 164; y += 4.4 - (y / 164) * 3) {
    for (let x = -4 + r() * 6; x < W; ) {
      const l = 6 + r() * 26;
      if (!shaft(x + l / 2, y) && r() < 0.55 + (y / 164) * 0.45) water += `M${f(x)} ${f(y)}h${f(l)}`;
      x += l + 2 + r() * 6;
    }
  }
  s += pen(water, 0.95, { taper: [0.3, 0.4] });
  // The bubble, its city, and the light on its skin.
  const bx = W * 0.56;
  const br = Math.min(44, W * 0.3);
  const by = 70;
  s += `<circle cx="${f(bx)}" cy="${by}" r="${f(br)}" fill="${PAPER}"/>`;
  s += `<path d="M${f(bx - br * 0.86)} ${f(by + br * 0.5)} Q${f(bx)} ${f(by + br * 0.2)} ${f(bx + br * 0.86)} ${f(by + br * 0.5)} A${f(br)} ${f(br)} 0 0 1 ${f(bx - br * 0.86)} ${f(by + br * 0.5)} Z" fill="${INK}"/>`;
  let city = "";
  for (const [ox, h, wd, spire] of [[-0.56, 0.36, 0.1, 0], [-0.38, 0.62, 0.08, 1], [-0.22, 0.46, 0.13, 0], [0.0, 0.84, 0.09, 1], [0.16, 0.52, 0.14, 0], [0.36, 0.66, 0.08, 1], [0.5, 0.34, 0.1, 0]]) {
    const x0 = bx + ox * br;
    const top = by + br * 0.4 - h * br;
    const ww = wd * br;
    city += `M${f(x0)} ${f(by + br * 0.42)} V${f(top + ww)} A${f(ww)} ${f(ww)} 0 0 1 ${f(x0 + 2 * ww)} ${f(top + ww)} V${f(by + br * 0.42)} Z`;
    if (spire) city += `M${f(x0 + ww * 0.6)} ${f(top + 1)} L${f(x0 + ww)} ${f(top - ww * 2.2)} L${f(x0 + ww * 1.4)} ${f(top + 1)} Z`;
  }
  s += blot(city);
  let win = "";
  for (const [ox, oy] of [[-0.42, -0.02], [-0.22, -0.12], [-0.22, 0.08], [0.2, -0.24], [0.2, 0], [-0.02, 0.06], [0.37, 0.1]]) win += `M${f(bx + ox * br)} ${f(by + oy * br)}h1.8v2.6h-1.8z`;
  s += blot(win, PAPER);
  s += blot(ringD(bx, by, br, br, 1.4));
  s += pen(`M${f(bx - br * 0.78)} ${f(by - br * 0.32)} A${f(br * 0.85)} ${f(br * 0.85)} 0 0 1 ${f(bx - br * 0.18)} ${f(by - br * 0.82)}`, 2.4, { taper: [0.3, 0.3] });
  s += pen(`M${f(bx + br * 0.5)} ${f(by + br * 0.68)} A${f(br * 0.86)} ${f(br * 0.86)} 0 0 0 ${f(bx + br * 0.82)} ${f(by + br * 0.18)}`, 1, { color: PAPER, taper: [0.3, 0.3] });
  // Bubbles rising.
  for (const [fx, y, rr] of [[0.14, 40, 5], [0.2, 64, 3], [0.1, 96, 4], [0.86, 30, 4], [0.9, 54, 2.5], [0.82, 108, 3.5]]) {
    const x = fx * W;
    s += `<circle cx="${f(x)}" cy="${y}" r="${rr}" fill="${PAPER}"/>` + blot(ringD(x, y, rr, rr, 0.9)) + pen(`M${f(x - rr * 0.55)} ${f(y - rr * 0.1)} A${f(rr * 0.6)} ${f(rr * 0.6)} 0 0 1 ${f(x - rr * 0.05)} ${f(y - rr * 0.6)}`, 0.9, { taper: [0.3, 0.3] });
  }
  // A school of fish.
  let fish = "";
  for (let i = 0; i < 7; i++) {
    const x = W * 0.12 + (i % 4) * 9 + (i > 3 ? 5 : 0);
    const y = 120 + (i > 3 ? 7 : 0) + (i % 2) * 2;
    fish += `M${f(x)} ${f(y)} q4 -3 8 0 l3 -2.4 v4.8 l-3 -2.4 q-4 3 -8 0 Z`;
  }
  s += blot(fish);
  // Kelp and coral on the sea floor.
  s += `<path d="M-4 152 Q${f(W * 0.3)} 144 ${f(W * 0.55)} 150 T${f(W + 4)} 146 V168 H-4 Z" fill="${INK}"/>`;
  let kelp = "";
  for (const kx of [W * 0.06, W * 0.1, W * 0.92, W * 0.96]) kelp += `M${f(kx)} 156 C${f(kx - 6)} 138 ${f(kx + 6)} 124 ${f(kx - 2)} ${f(100 + (kx % 9))}`;
  s += pen(kelp, 3.2, { taper: [0.02, 0.9] });
  let coral = "";
  for (const [cx2, sd] of [[W * 0.3, 3], [W * 0.74, 5]]) for (const a of [-44, -18, 8, 34]) coral += branches(cx2, 152, a, 8, 2.2, sd + a, { depth: 3, spread: 30, shrink: 0.8, gnarl: 0.5 });
  s += blot(coral);
  return s;
}

// The colosseum under a cage of strings drawn down from the sky, with the
// town's roofs and a few sunflowers in front.
function dressrosa(W) {
  const c = W / 2;
  let s = ground(W);
  s += cumulus([[W * 0.16, 40, 10], [W * 0.16 - 12, 44, 7], [W * 0.16 + 12, 45, 7]], { w: 1.3, step: 1.5, hw: 0.5, seed: 3 });
  s += cumulus([[W * 0.84, 30, 9], [W * 0.84 - 11, 34, 6], [W * 0.84 + 11, 35, 6]], { w: 1.3, step: 1.5, hw: 0.5, seed: 6 });
  let strings = "";
  for (let i = 0; i <= 30; i++) strings += `M${f(c)} -120 L${f(-0.4 * W + (i / 30) * 1.8 * W)} 168`;
  s += pen(strings, 0.6, { taper: [0.6, 0.05], wave: 0.1 });
  // The arena: a ring of arches in three tiers, shaded round its curve.
  const rx = Math.min(W * 0.38, 92);
  const ry = rx * 0.2;
  const top = 96;
  const bot = 142;
  const front = (y, k = 1) => arcPtsFront(c, y, rx * k, ry * k);
  const body = front(top).concat(front(bot).reverse());
  s += `<path d="${pts(body)}" fill="${PAPER}"/>`;
  s += `<path d="M${f(c - rx)} ${top} A${f(rx)} ${f(ry)} 0 0 1 ${f(c + rx)} ${top} A${f(rx)} ${f(ry)} 0 0 1 ${f(c - rx)} ${top} Z" fill="${PAPER}"/>`;
  s += `<path d="M${f(c - rx * 0.9)} ${top} A${f(rx * 0.9)} ${f(ry * 0.9)} 0 0 1 ${f(c + rx * 0.9)} ${top} L${f(c + rx * 0.9)} ${top + 5} A${f(rx * 0.9)} ${f(ry * 0.9)} 0 0 0 ${f(c - rx * 0.9)} ${top + 5} Z" fill="${INK}"/>`;
  let arches = "";
  const tiers = [[top + 4, top + 16], [top + 19, top + 31], [top + 34, bot - 2]];
  for (const [y0, y1] of tiers) {
    const n = Math.max(7, Math.round(rx / 7.5));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const ang = Math.PI * (1 - t);
      const x = c + Math.cos(ang) * rx;
      const yo = Math.sin(ang) * ry;
      const hw = Math.sin(ang) * (rx / n) * 1.05;
      if (hw < 0.8) continue;
      arches += `M${f(x - hw)} ${f(y1 + yo)} V${f(y0 + yo + hw)} A${f(hw)} ${f(hw)} 0 0 1 ${f(x + hw)} ${f(y0 + yo + hw)} V${f(y1 + yo)} Z`;
    }
  }
  s += blot(arches);
  s += blot(hatchPoly(body, { angle: 90, step: 1.4, w: 0.6, seed: 3, keep: (x) => Math.max(0, (x - c) / rx - 0.35) * 1.8 + Math.max(0, (c - x) / rx - 0.75) * 2 }));
  for (const [y0] of tiers) s += pen("M" + front(y0 - 1.5).map(([x, y]) => `${f(x)} ${f(y)}`).join("L"), 0.8, { taper: [0.05, 0.05] });
  s += pen("M" + body.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z", 1.6, { wave: 0.2 });
  s += blot(ringD(c, top, rx, ry, 1.5));
  // Roofs of the town in front.
  const roofs = [];
  for (let x = -6, i = 0; x < W + 10; i++) {
    const wd = 22 + ((i * 7) % 10);
    if (x + wd < c - rx * 0.55 || x > c + rx * 0.55) roofs.push([x, wd, 140 + ((i * 5) % 8)]);
    x += wd - 2;
  }
  for (const [x, wd, y] of roofs) {
    const roof = `M${f(x)} ${f(y + 6)} L${f(x + wd / 2)} ${f(y - 6)} L${f(x + wd)} ${f(y + 6)} V168 H${f(x)} Z`;
    s += `<path d="${roof}" fill="${PAPER}"/>` + blot(hatchPoly([[x, y + 6], [x + wd / 2, y - 6], [x + wd, y + 6]], { angle: 0, step: 1.7, w: 0.6, seed: x }));
    s += pen(`M${f(x)} ${f(y + 6)} L${f(x + wd / 2)} ${f(y - 6)} L${f(x + wd)} ${f(y + 6)} M${f(x + 1)} ${f(y + 6)} V168 M${f(x + wd - 1)} ${f(y + 6)} V168`, 1.2, { taper: [0.05, 0.05] });
    s += blot(`M${f(x + wd / 2 - 2)} ${f(y + 10)}h4v6h-4z`);
  }
  // Sunflowers at the edges.
  for (const [fx, fy, fr] of [[W * 0.07, 128, 7], [W * 0.93, 124, 8]]) {
    s += pen(`M${f(fx)} ${f(fy + fr)} Q${f(fx + 2)} 150 ${f(fx - 1)} 168`, 1.6, { taper: [0.02, 0.02] });
    s += pen(`M${f(fx)} 150 q-7 -5 -11 -1 q5 4 11 1 M${f(fx + 1)} 156 q7 -6 11 -2 q-5 5 -11 2`, 1, { taper: [0.1, 0.1] });
    let pet = "";
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      pet += `M${f(fx + Math.cos(a) * fr * 0.7)} ${f(fy + Math.sin(a) * fr * 0.7)}Q${f(fx + Math.cos(a + 0.2) * fr * 1.5)} ${f(fy + Math.sin(a + 0.2) * fr * 1.5)} ${f(fx + Math.cos(a) * fr * 1.8)} ${f(fy + Math.sin(a) * fr * 1.8)}`;
    }
    s += `<circle cx="${f(fx)}" cy="${f(fy)}" r="${f(fr * 1.7)}" fill="${PAPER}"/>` + pen(pet, 1.1, { taper: [0.1, 0.8] });
    s += `<circle cx="${f(fx)}" cy="${f(fy)}" r="${f(fr * 0.75)}" fill="${INK}"/>` + blot(hatchPoly(arcPtsFull(fx, fy, fr * 0.6), { angle: 45, step: 1.3, w: 0.4, cross: 90, seed: 2 }), PAPER);
  }
  return s;
}

// Points round the front half of an ellipse, left to right.
const arcPtsFront = (cx, cy, rx, ry, n = 28) => Array.from({ length: n + 1 }, (_, i) => [cx - Math.cos((i / n) * Math.PI) * rx, cy + Math.sin((i / n) * Math.PI) * ry]);
const arcPtsFull = (cx, cy, r, n = 24) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r]);

// A castle of stacked cake: round tiers dripping with icing, shaded round
// their curve, windows let into them, candles for towers, berries on top.
function wholeCake(W) {
  const c = W / 2;
  let s = ground(W) + skyPen(W, 96, 14, 5.6, 0.7);
  s += cumulus([[W * 0.12, 34, 10], [W * 0.12 - 12, 38, 7], [W * 0.12 + 12, 39, 7]], { w: 1.3, step: 1.5, hw: 0.5, seed: 4 });
  s += cumulus([[W * 0.88, 50, 9], [W * 0.88 - 11, 54, 6], [W * 0.88 + 11, 55, 6]], { w: 1.3, step: 1.5, hw: 0.5, seed: 5 });
  s += seaFrom(W, 146, 12);
  const base = Math.min(W * 0.78, 150);
  const tiers = [[base, 112, 146], [base * 0.7, 84, 112], [base * 0.44, 60, 84]];
  // Candles standing on the top tier.
  const tw = base * 0.44;
  for (const [ox, h] of [[-0.28, 20], [0, 28], [0.28, 20]]) {
    const x = c + ox * tw;
    const y0 = 60 + Math.abs(ox) * 4;
    s += solid(`M${f(x - 3)} ${f(y0)} V${f(y0 - h)} H${f(x + 3)} V${f(y0)} Z`, 1.1);
    s += blot(hatchPoly([[x + 0.6, y0 - h], [x + 3, y0 - h], [x + 3, y0], [x + 0.6, y0]], { angle: 90, step: 1, w: 0.4, seed: x }));
    s += pen(`M${f(x - 3)} ${f(y0 - h + 6)} l6 -3 M${f(x - 3)} ${f(y0 - h + 13)} l6 -3`, 0.9, { taper: [0.1, 0.1] });
    const fy = y0 - h - 2;
    s += solid(`M${f(x)} ${f(fy)} q-3.4 -3 0 -9 q3.4 6 0 9 Z`, 1) + `<path d="M${f(x)} ${f(fy - 1)} q-1.3 -1.6 0 -4 q1.3 2.4 0 4 Z" fill="${INK}"/>`;
  }
  for (const [wd, top, bottom] of tiers) {
    const x0 = c - wd / 2;
    const x1 = c + wd / 2;
    const ry = wd * 0.09;
    const frontTop = arcPtsFront(c, top, wd / 2, ry);
    const frontBot = arcPtsFront(c, bottom, wd / 2, ry);
    const face = frontTop.concat(frontBot.slice().reverse());
    s += `<path d="${pts(face)}" fill="${PAPER}"/>`;
    s += `<ellipse cx="${f(c)}" cy="${top}" rx="${f(wd / 2)}" ry="${f(ry)}" fill="${PAPER}"/>`;
    // Shading round the right of the drum, a little on the left.
    s += blot(hatchPoly(face, { angle: 90, step: 1.3, w: 0.55, seed: top, keep: (x) => Math.max(0, (x - c) / (wd / 2) - 0.45) * 2.2 + Math.max(0, (c - x) / (wd / 2) - 0.8) * 2.5 }));
    // A band of filling through the middle, and arched windows.
    const mid = top + (bottom - top) * 0.55;
    s += pen("M" + arcPtsFront(c, mid, wd / 2, ry).map(([x, y]) => `${f(x)} ${f(y)}`).join("L"), 0.9, { taper: [0.05, 0.05] });
    s += pen("M" + arcPtsFront(c, mid + 3, wd / 2, ry).map(([x, y]) => `${f(x)} ${f(y)}`).join("L"), 0.9, { taper: [0.05, 0.05] });
    let win = "";
    const n = Math.max(2, Math.round(wd / 26));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const ang = Math.PI * (1 - (0.15 + t * 0.7));
      const x = c + Math.cos(ang) * (wd / 2);
      const yo = Math.sin(ang) * ry;
      const hw = Math.sin(ang) * 2.6;
      win += `M${f(x - hw)} ${f(bottom - 3 + yo)} v-7 a${f(hw)} ${f(hw)} 0 0 1 ${f(2 * hw)} 0 v7 Z`;
    }
    s += blot(win);
    s += pen(`M${f(x0)} ${top} V${bottom} M${f(x1)} ${top} V${bottom}`, 1.5, { taper: [0.05, 0.05] });
    s += pen("M" + frontBot.map(([x, y]) => `${f(x)} ${f(y)}`).join("L"), 1.7, { taper: [0.05, 0.05] });
    // Icing poured over the rim, running down in drips.
    const r = rng(top);
    let drip = `M${f(x0 - 1)} ${top}`;
    const nd = Math.max(5, Math.round(wd / 9));
    for (let i = 0; i < nd; i++) {
      const t0 = i / nd;
      const t1 = (i + 1) / nd;
      const [ax, ay] = frontTop[Math.round(t0 * (frontTop.length - 1))];
      const [bx, by] = frontTop[Math.round(t1 * (frontTop.length - 1))];
      const len = 3 + r() * 7;
      const mx = (ax + bx) / 2;
      drip += `L${f(ax)} ${f(ay + 2)} Q${f(ax + (mx - ax) * 0.4)} ${f(ay + 3)} ${f(mx - 1.6)} ${f((ay + by) / 2 + len)} Q${f(mx)} ${f((ay + by) / 2 + len + 2.4)} ${f(mx + 1.6)} ${f((ay + by) / 2 + len)} Q${f(bx - (bx - mx) * 0.4)} ${f(by + 3)} ${f(bx)} ${f(by + 2)}`;
    }
    drip += `L${f(x1 + 1)} ${top} A${f(wd / 2 + 1)} ${f(ry + 1)} 0 0 0 ${f(x0 - 1)} ${top} Z`;
    s += solid(drip, 1.3);
    s += pen(`M${f(c - wd * 0.3)} ${f(top - ry * 0.4)} q${f(wd * 0.1)} -1.4 ${f(wd * 0.22)} -0.8`, 0.8, { taper: [0.4, 0.4] });
  }
  // Berries on the lower tiers.
  for (const [wd, top] of tiers.slice(0, 2)) {
    for (const ox of [-0.36, 0.36]) {
      const x = c + ox * wd;
      const y = top - 2;
      s += `<path d="M${f(x - 3.4)} ${f(y - 1)} Q${f(x - 3.4)} ${f(y + 4)} ${f(x)} ${f(y + 5)} Q${f(x + 3.4)} ${f(y + 4)} ${f(x + 3.4)} ${f(y - 1)} Q${f(x)} ${f(y - 3.5)} ${f(x - 3.4)} ${f(y - 1)} Z" fill="${INK}"/>`;
      s += `<path d="M${f(x - 1.5)} ${f(y)}h0.1M${f(x + 1)} ${f(y + 1)}h0.1M${f(x - 0.3)} ${f(y + 3)}h0.1" stroke="${PAPER}" stroke-width="0.9" stroke-linecap="round"/>`;
    }
  }
  return s;
}

// The land of samurai: a snow-capped mountain against a great sun, bands of
// mist, a castle of curving roofs on a cliff with a waterfall, and petals.
function wano(W) {
  const m = W * 0.64;
  let s = ground(W);
  // The sun, ruled through with the sky.
  s += `<circle cx="${f(m + 30)}" cy="44" r="30" fill="${PAPER}"/>`;
  s += skyPen(W, 90, 15, 4.8, 0.7);
  s += `<circle cx="${f(m + 30)}" cy="44" r="27" fill="${PAPER}"/>` + blot(ringD(m + 30, 44, 27, 27, 1.4));
  let band = "";
  for (let y = 50; y < 70; y += 4) band += `M${f(m + 30 - Math.sqrt(Math.max(0, 729 - (y - 44) ** 2)))} ${y}H${f(m + 30 + Math.sqrt(Math.max(0, 729 - (y - 44) ** 2)))}`;
  s += pen(band, 1, { taper: [0.1, 0.1] });
  // The mountain: hatched down its shadowed flank, scored by gullies.
  const left = qPts([m - 112, 141], [m - 38, 78], [m - 12, 32], 14);
  const right = qPts([m + 12, 32], [m + 38, 78], [m + 112, 141], 14);
  const mount = left.concat(right);
  s += `<path d="${pts(mount)}" fill="${PAPER}"/>`;
  s += blot(hatchPoly([[m, 32], ...right, [m + 112, 141], [m + 14, 141]], { angle: 74, step: 1.6, w: 0.62, seed: 4, heavy: "start" }));
  s += blot(hatchPoly([[m - 2, 34], [m - 30, 90], [m - 62, 141], [m - 24, 141]], { angle: 100, step: 2.6, w: 0.5, seed: 5, keep: () => 0.6 }));
  let gully = "";
  for (const [x0, x1] of [[-6, -40], [6, 22], [-16, -66], [16, 58]]) gully += `M${f(m + x0)} 52 Q${f(m + (x0 + x1) / 2 + 3)} 92 ${f(m + x1)} 136`;
  s += pen(gully, 0.9, { taper: [0.2, 0.7] });
  // The snowcap, with its ragged lower edge.
  const cap = `M${f(m - 12)} 32 L${f(m + 12)} 32 Q${f(m + 20)} 46 ${f(m + 26)} 56 l-5 -2 -3 8 -5 -7 -4 6 -4 -8 -5 9 -4 -9 -4 6 -5 -7 -4 5 Q${f(m - 21)} 46 ${f(m - 12)} 32 Z`;
  s += solid(cap, 1.2);
  s += pen(`M${f(m - 12)} 32 L${f(m + 12)} 32`, 1.3);
  s += pen("M" + mount.map(([x, y]) => `${f(x)} ${f(y)}`).join("L"), 1.8, { taper: [0.1, 0.1] });
  s += seaFrom(W, 140, 14);
  // The cliff, black, with a waterfall pouring off it.
  const x = Math.max(30, W * 0.2);
  s += `<path d="M-4 168 V112 Q${f(x - 12)} 104 ${f(x + 30)} 112 L${f(x + 38)} 168 Z" fill="${INK}"/>`;
  let cracks = "";
  for (const [ax, ay, bx2, by2] of [[x - 14, 120, x - 6, 140], [x + 6, 118, x + 16, 150], [x + 22, 124, x + 30, 160], [x - 24, 130, x - 20, 160]]) cracks += `M${f(ax)} ${ay} L${f(bx2)} ${by2}`;
  s += pen(cracks, 0.8, { color: PAPER, taper: [0.2, 0.7] });
  const fx = x + 31;
  s += `<path d="M${f(fx - 4)} 112 Q${f(fx + 4)} 120 ${f(fx + 6)} 140 H${f(fx - 2)} Q${f(fx - 2)} 122 ${f(fx - 8)} 113 Z" fill="${PAPER}"/>`;
  s += pen(`M${f(fx - 2)} 114 Q${f(fx + 2)} 124 ${f(fx + 2.5)} 140 M${f(fx - 5)} 114 Q${f(fx - 1)} 126 ${f(fx)} 140`, 0.7, { taper: [0.2, 0.3] });
  s += cumulus([[fx + 2, 142, 5], [fx - 5, 144, 4], [fx + 8, 144, 4]], { w: 1, shade: false, seed: 2 });
  // The castle: three roofs sweeping up at the eaves over pale walls.
  const roofs = [[30, 104], [22, 84], [14, 66]];
  for (const [half, y] of roofs) {
    s += solid(`M${f(x - half + 6)} ${y + 18} V${y + 4} H${f(x + half - 6)} V${y + 18} Z`, 1.2);
    let wins = "";
    for (let wx = x - half + 10; wx < x + half - 10; wx += 6) wins += `M${f(wx)} ${y + 8}h2.4v5h-2.4z`;
    s += blot(wins);
    s += blot(hatchPoly([[x + half * 0.3, y + 4], [x + half - 6, y + 4], [x + half - 6, y + 18], [x + half * 0.3, y + 18]], { angle: 90, step: 1.3, w: 0.45, seed: y }));
    const roof = `M${f(x - half - 6)} ${y + 2} Q${f(x - half + 2)} ${y + 5} ${f(x - half + 6)} ${y + 1} L${f(x - half * 0.4)} ${y - 6} Q${f(x)} ${y - 9} ${f(x + half * 0.4)} ${y - 6} L${f(x + half - 6)} ${y + 1} Q${f(x + half - 2)} ${y + 5} ${f(x + half + 6)} ${y + 2} L${f(x + half - 2)} ${y + 6} Q${f(x)} ${y + 2} ${f(x - half + 2)} ${y + 6} Z`;
    s += `<path d="${roof}" fill="${INK}"/>`;
    let tiles = "";
    for (let tx = x - half + 2; tx < x + half - 2; tx += 2.6) tiles += `M${f(tx)} ${y - 1 - Math.max(0, 4 - Math.abs(tx - x) * 0.25)} L${f(tx + (tx - x) * 0.08)} ${y + 3}`;
    s += pen(tiles, 0.5, { color: PAPER, taper: [0.2, 0.2] });
    s += pen(`M${f(x - half * 0.4)} ${y - 6} Q${f(x)} ${y - 9} ${f(x + half * 0.4)} ${y - 6}`, 0.8, { color: PAPER, taper: [0.2, 0.2] });
  }
  s += blot(`M${f(x - 4)} 58 L${f(x)} 50 L${f(x + 4)} 58 Z`);
  // Petals on the wind.
  const r = rng(21);
  let petals = "";
  for (let i = 0; i < Math.round(W / 16); i++) {
    const px = r() * W;
    const py = 10 + r() * 120;
    const a = r() * 180;
    petals += `<path d="M${f(px - 3.2)} ${f(py)} Q${f(px)} ${f(py - 2.6)} ${f(px + 3.2)} ${f(py)} L${f(px + 2)} ${f(py + 0.3)} L${f(px + 3.2)} ${f(py + 0.9)} Q${f(px)} ${f(py + 2.8)} ${f(px - 3.2)} ${f(py)} Z" transform="rotate(${f(a)} ${f(px)} ${f(py)})" fill="${PAPER}" stroke="${INK}" stroke-width="0.8"/>`;
  }
  return s + petals;
}

// The island of the future: a gridded egg of a dome ringed by an orbit,
// riding a floating rock over a sea of cloud, with a lab tower and sparkles.
function egghead(W) {
  const c = W / 2;
  let s = ground(W) + skyPen(W, 60, 31, 5.6, 0.7);
  s += `<path d="${speedLines(0, W, 4, 30, Math.round(W / 14), 31)}" fill="${INK}" opacity="0.85"/>`;
  // The floating rock, heavy and hatched underneath.
  const rock = `M${f(c - 50)} 100 Q${f(c)} 94 ${f(c + 50)} 100 L${f(c + 40)} 112 L${f(c + 30)} 110 L${f(c + 20)} 126 L${f(c + 10)} 122 L${f(c)} 140 L${f(c - 8)} 124 L${f(c - 20)} 130 L${f(c - 26)} 114 L${f(c - 38)} 116 Z`;
  s += `<path d="${rock}" fill="${PAPER}"/>`;
  s += blot(hatchPoly([[c - 50, 100], [c + 50, 100], [c + 40, 112], [c + 30, 110], [c + 20, 126], [c + 10, 122], [c, 140], [c - 8, 124], [c - 20, 130], [c - 26, 114], [c - 38, 116]], { angle: 30, step: 1.5, w: 0.6, seed: 4, cross: 70, keep: (x, y) => (y - 100) / 16 }));
  s += pen(rock, 1.8, { wave: 0.2 });
  s += pen(`M${f(c - 14)} 104 l4 10 -3 6 M${f(c + 16)} 104 l-3 9 M${f(c + 34)} 102 l-2 5`, 0.8, { taper: [0.2, 0.6] });
  // The orbit behind, the egg, then the orbit in front.
  s += pen(`M${f(c - 56)} 80 A56 13 0 0 1 ${f(c + 56)} 80`, 1.4, { taper: [0.2, 0.2] });
  s += `<ellipse cx="${f(c)}" cy="66" rx="26" ry="34" fill="${PAPER}"/>`;
  s += `<g transform="translate(${f(c)} 66) scale(0.765 1)">${blot(orbShade(0, 0, 34, { lx: -0.7, ly: -0.6, lit: 0.72, angle: 60, step: 1.7, w: 0.55, core: 0.14, seed: 3 }))}</g>`;
  let grid = "";
  for (const k of [-0.6, -0.25, 0.1, 0.45]) grid += `M${f(c - 26 * Math.sqrt(1 - k * k))} ${f(66 + k * 34)} Q${f(c)} ${f(66 + k * 34 + 6)} ${f(c + 26 * Math.sqrt(1 - k * k))} ${f(66 + k * 34)}`;
  for (const k of [-0.55, 0, 0.55]) grid += `M${f(c)} 32 Q${f(c + k * 40)} 66 ${f(c)} 100`;
  s += pen(grid, 0.7, { taper: [0.2, 0.2] });
  s += blot(ringD(c, 66, 26, 34, 1.9));
  s += pen(`M${f(c - 16)} 44 q6 -10 15 -12`, 2, { color: PAPER, taper: [0.3, 0.3] });
  s += `<path d="M${f(c - 56)} 80 A56 13 0 0 0 ${f(c + 56)} 80" fill="none" stroke="${PAPER}" stroke-width="4"/>` + pen(`M${f(c - 56)} 80 A56 13 0 0 0 ${f(c + 56)} 80`, 1.6, { taper: [0.15, 0.15] });
  // A lab tower on the rock's edge.
  const lt = c + 38;
  s += solid(`M${f(lt - 4)} 100 V72 H${f(lt + 4)} V100 Z`, 1.1) + blot(`M${f(lt - 2)} 78h4v2h-4z M${f(lt - 2)} 85h4v2h-4z M${f(lt - 2)} 92h4v2h-4z`);
  s += pen(`M${f(lt)} 72 V62`, 1) + blot(ringD(lt, 61, 1.6, 1.6, 0.9));
  // Sparkles.
  const star = (x, y, k) => `M${f(x)} ${f(y - k * 2)} Q${f(x)} ${f(y)} ${f(x + k * 2)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y + k * 2)} Q${f(x)} ${f(y)} ${f(x - k * 2)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y - k * 2)} Z`;
  s += blot(star(W * 0.15, 56, 5) + star(W * 0.86, 38, 4) + star(W * 0.9, 92, 3) + star(W * 0.1, 92, 2.5));
  // The sea of cloud below.
  const lobes = [];
  const cr = rng(16);
  for (let cx = -8; cx < W + 20; cx += 20 + cr() * 8) lobes.push([cx, 146 + cr() * 6, 12 + cr() * 6]);
  for (let cx = 4; cx < W + 20; cx += 24 + cr() * 8) lobes.push([cx, 162, 13 + cr() * 4]);
  s += cumulus(lobes, { w: 1.6, step: 1.8, hw: 0.6, band: 0.35, seed: 7 });
  return s;
}

// A tree so big an island grows on it: a barked trunk rising out of the sea
// into a canopy that fills the sky, and a longship at its roots for scale.
function elbaf(W) {
  const c = W * 0.6;
  let s = ground(W);
  // Far snowy peaks.
  s += pen(`M-4 132 L${f(W * 0.12)} 112 L${f(W * 0.2)} 122 L${f(W * 0.3)} 104 L${f(W * 0.42)} 130 M${f(W * 0.78)} 130 L${f(W * 0.9)} 110 L${f(W + 4)} 124`, 0.9, { taper: [0.1, 0.1] });
  s += blot(hatchPoly([[W * 0.3, 104], [W * 0.42, 130], [W * 0.34, 130]], { angle: 70, step: 1.5, w: 0.45, seed: 1 }) + hatchPoly([[W * 0.9, 110], [W + 4, 124], [W + 4, 130], [W * 0.95, 130]], { angle: 70, step: 1.5, w: 0.45, seed: 2 }));
  s += seaFrom(W, 132, 18);
  // The trunk, its bark running up it, darkest on the right.
  const trunk = [[c - 24, 140], [c - 16, 118], [c - 13, 86], [c - 12, 40], [c + 12, 40], [c + 13, 86], [c + 17, 118], [c + 26, 140]];
  s += `<path d="M${f(c - 24)} 140 C${f(c - 15)} 114 ${f(c - 13)} 80 ${f(c - 12)} 40 H${f(c + 12)} C${f(c + 13)} 80 ${f(c + 16)} 114 ${f(c + 26)} 140 Z" fill="${PAPER}"/>`;
  let bark = "";
  const r = rng(6);
  for (let i = 0; i < 9; i++) {
    const u = -0.85 + (i / 8) * 1.7;
    const xb = (y) => c + u * (12 + Math.max(0, (y - 86) / 54) ** 2 * 12) + Math.sin(y * 0.15 + i) * 0.8;
    let y = 42 + r() * 8;
    while (y < 138) {
      const l = 8 + r() * 18;
      bark += `M${f(xb(y))} ${f(y)} Q${f(xb(y + l / 2) + 0.8)} ${f(y + l / 2)} ${f(xb(Math.min(139, y + l)))} ${f(Math.min(139, y + l))}`;
      y += l + 2 + r() * 6;
    }
  }
  s += pen(bark, 0.8, { taper: [0.3, 0.4] });
  s += blot(hatchPoly(trunk.slice(4).concat([[c + 4, 140], [c + 4, 40]]), { angle: 90, step: 1.2, w: 0.6, seed: 3, keep: (x) => (x - c) / 10 }));
  s += blot(ringD(c - 3, 96, 3, 4.5, 0.9) + ringD(c - 3, 96, 1.4, 2.4, 0.7));
  s += pen(`M${f(c - 24)} 140 C${f(c - 15)} 114 ${f(c - 13)} 80 ${f(c - 12)} 40 M${f(c + 12)} 40 C${f(c + 13)} 80 ${f(c + 16)} 114 ${f(c + 26)} 140`, 1.9, { taper: [0.05, 0.05] });
  s += pen(`M${f(c - 22)} 138 q-10 -1 -20 5 M${f(c + 24)} 138 q12 -2 22 4 M${f(c - 8)} 140 q-2 4 -8 7`, 2.2, { taper: [0.05, 0.9] });
  // Great boughs forking off the top of the trunk into the leaves.
  s += pen(`M${f(c - 6)} 84 C${f(c - 14)} 66 ${f(c - W * 0.2)} 58 ${f(c - W * 0.38)} 40 M${f(c + 6)} 82 C${f(c + 14)} 64 ${f(c + W * 0.2)} 56 ${f(c + W * 0.36)} 38 M${f(c - 2)} 70 C${f(c - 4)} 56 ${f(c - 10)} 50 ${f(c - 16)} 40`, 6, { taper: [0.05, 0.85], min: 0.15 });
  s += pen(`M${f(c - W * 0.22)} 56 q-8 -2 -14 -10 M${f(c + W * 0.22)} 54 q8 -3 12 -10`, 2.4, { taper: [0.05, 0.9] });
  // The canopy, a mass of leaf filling the top of the panel.
  const lobes = [];
  const lr = rng(5);
  for (let x = -10; x < W + 20; x += 24 + lr() * 8) lobes.push([x, 4 + lr() * 10, 20 + lr() * 6]);
  for (let x = -4; x < W + 20; x += 26 + lr() * 8) {
    const near = 1 - Math.min(1, Math.abs(x - c) / (W * 0.5));
    lobes.push([x, 22 + near * 14 + lr() * 6, 13 + near * 6 + lr() * 5]);
  }
  lobes.push([c - 24, 46, 14], [c + 26, 47, 14], [c, 54, 16]);
  s += cumulus(lobes, { w: 1.8, step: 1.7, hw: 0.7, band: 0.5, leafy: 1.6, seed: 9 });
  let leaves = "";
  for (let i = 0; i < Math.round(W / 4); i++) {
    const x = lr() * W;
    const y = 4 + lr() * 52;
    leaves += `M${f(x)} ${f(y)} q2 -2.4 4 -0.6`;
  }
  s += pen(leaves, 0.7, { taper: [0.2, 0.6] });
  // A longship: shields along the side, a striped sail, a beast at the prow.
  const bx = Math.max(10, W * 0.08);
  s += reflect(bx, bx + 46, 142, 10, 3, 1);
  s += pen(`M${f(bx + 22)} 136 V102`, 1.6, { taper: [0.05, 0.05] });
  const sail = `M${f(bx + 9)} 106 H${f(bx + 35)} Q${f(bx + 37)} 116 ${f(bx + 35)} 126 H${f(bx + 9)} Q${f(bx + 7)} 116 ${f(bx + 9)} 106 Z`;
  s += solid(sail, 1.3) + blot(hatchPoly([[bx + 14, 106], [bx + 19, 106], [bx + 19, 126], [bx + 14, 126]], { angle: 90, step: 1, w: 0.5, seed: 2 }) + hatchPoly([[bx + 25, 106], [bx + 30, 106], [bx + 30, 126], [bx + 25, 126]], { angle: 90, step: 1, w: 0.5, seed: 3 }));
  s += blot(`M${f(bx)} 134 Q${f(bx + 22)} 144 ${f(bx + 46)} 134 L${f(bx + 50)} 124 Q${f(bx + 54)} 120 ${f(bx + 51)} 118 Q${f(bx + 47)} 122 ${f(bx + 46)} 130 Q${f(bx + 22)} 136 ${f(bx + 2)} 130 Q${f(bx - 2)} 124 ${f(bx - 5)} 122 Z`);
  let shields = "";
  for (let i = 0; i < 5; i++) shields += ringD(bx + 9 + i * 7, 133, 2.6, 2.6, 0.9);
  s += [0, 1, 2, 3, 4].map((i) => `<circle cx="${f(bx + 9 + i * 7)}" cy="133" r="2.6" fill="${i % 2 ? PAPER : INK}"/>`).join("") + blot(shields, PAPER);
  let oars = "";
  for (let i = 0; i < 4; i++) oars += `M${f(bx + 12 + i * 8)} 137 l-5 7`;
  s += pen(oars, 0.9, { taper: [0.1, 0.5] });
  return s;
}

// ---------- Pieces for the sea chart ----------

// An island on the chart, on a 64 x 56 grid: the hill, its outline, waves
// lapping at it, the beach round it, a shine for an inked hill and pen
// hatching for a shaded one, as path data to fill.
const HILL = "M7 46 C11 29 20 15 32 13 C44 15 53 29 57 46 Z";
export const ISLAND = {
  hill: HILL,
  outline: penD(HILL, 2.6, { wave: 0.25 }),
  waves: penD("M2 51 q8 -4 16 0 t16 0 t16 0 t14 0", 1.7, { taper: [0.15, 0.3] }),
  beach: ringD(32, 45.5, 26, 6, 2.3),
  shine: penD("M18 32 Q22 21 31 18 M14.5 40 q1 -3.4 3 -5.6", 2, { taper: [0.15, 0.7] }),
  hatch:
    hatchPoly([[7, 46], [11, 31], [20, 17], [32, 13], [44, 15], [53, 29], [57, 46]], { angle: -40, step: 2.6, w: 0.75, seed: 3 }) +
    hatchPoly([[34, 14], [44, 16], [53, 29], [57, 46], [36, 46]], { angle: 40, step: 2.4, w: 0.7, seed: 4 }),
};

// The little ship that marks where you are on the chart: the same caravel as
// the splash, simplified to read at the size of a thumbnail, facing right.
export function mapShip() {
  let s = "";
  s += pen("M31 7 L13 36 M31 7 L49 36", 0.6, { taper: [0.1, 0.1] });
  s += pen("M31 43 V5", 2.1, { taper: [0.03, 0.03], min: 0.6 }) + pen("M46 39 V16", 1.6, { taper: [0.04, 0.04], min: 0.6 });
  // The striped rear sail.
  const rs = "M42 24 L53 21 Q52.6 27 52 32 Q47.5 33.4 43.4 35 Q42.4 30 42 24 Z";
  s += `<path d="${rs}" fill="${PAPER}"/>`;
  s += blot(hatchPoly([[44.5, 23.3], [47.5, 22.5], [47.7, 33.8], [45, 34.6]], { angle: 80, step: 1, w: 0.5, seed: 2 }) + hatchPoly([[50, 21.8], [53, 21], [52.4, 32], [50.2, 32.6]], { angle: 80, step: 1, w: 0.5, seed: 3 }));
  s += pen(rs, 1.1) + pen("M41 24.6 L54 20.8", 1.3, { taper: [0.1, 0.1] });
  // The main sail hanging from its yard, shaded under the yard and by the folds.
  const ms = "M20 15.6 C20.6 21 21.6 26 23.6 29.6 Q28 27.6 32 30 Q37 27.2 42 26.2 C42 21 42.2 16 42.6 11 Z";
  s += `<path d="${ms}" fill="${PAPER}"/>`;
  s += blot(flicks(qPts([21, 15.4], [31, 13.2], [42, 11.2], 8), 0.05, 1, 3.6, 1.4, 0.55, 4) + flicks(qPts([27, 14.4], [27.6, 21], [28.4, 28.4], 6), 1, 0, 3.6, 1.5, 0.5, 5) + flicks(qPts([35, 13], [35.4, 20], [36, 28.2], 6), 1, 0, 3.6, 1.5, 0.5, 6));
  s += pen("M27 14.4 Q27.6 21 28.4 28.4 M35 13 Q35.4 20 36 28.2", 0.7, { taper: [0.15, 0.6] });
  s += pen(ms, 1.3, { wave: 0.25 }) + pen("M18 16.2 L44.6 10.4", 1.9, { taper: [0.06, 0.1], min: 0.5 });
  // Lookout and flag.
  s += solid("M28 8 H34 L33.4 11.4 H28.6 Z", 1);
  s += `<path d="M31 1.2 Q34.4 0 36.6 1 Q38.4 1.8 40.6 0.8 L39.4 3.4 L40.8 4.8 Q38 6 35.6 5.3 Q33.4 4.8 31 6.4 Z" fill="${INK}"/><circle cx="35.2" cy="3.3" r="1.2" fill="${PAPER}"/>`;
  // A tree of the orchard showing over the rail.
  s += cumulus([[38.6, 32.6, 3.2], [42.4, 32.4, 2.8]], { w: 1, shade: false, seed: 3 });
  // The hull: pale planks, the rail's gaps inked solid, a black band below.
  const hull = "M10 38 Q30 42.6 52 36 L51 44 Q49.6 50 45 52 L16 52 Q11.6 50 10.6 45 Q10 41.6 10 38 Z";
  s += `<path d="${hull}" fill="${PAPER}"/>`;
  s += pen("M10.4 41.6 Q30 45.6 51.6 40", 0.7, { taper: [0.1, 0.2] });
  s += blot("M10.6 45.6 Q30 48.6 51 44 L50.2 47.2 Q48.6 50.6 45 52 L16 52 Q12 50 10.6 45.6 Z");
  s += pen(hull, 1.6, { wave: 0.25 });
  const rail = [[11, 33], [31, 37.6], [52, 31.6]];
  const deck = [[10, 38], [30, 42.6], [52, 36]];
  const gap = [];
  for (let t = 0; t <= 1.0001; t += 0.1) gap.push(onQ(...rail, t));
  for (let t = 1; t >= -0.0001; t -= 0.1) gap.push(onQ(...deck, t));
  s += blot(pts(gap));
  let posts = "";
  for (let t = 0.1; t < 0.95; t += 0.14) {
    const [xr, yr] = onQ(...rail, t);
    const [xd, yd] = onQ(...deck, t);
    posts += `M${f(xr)} ${f(yr)}L${f(xd)} ${f(yd)}`;
  }
  s += pen(posts, 1.2, { color: PAPER, taper: [0.05, 0.05], min: 0.6 });
  for (const t of [0.3, 0.68]) {
    const [x, y] = onQ(...deck, t);
    s += carved(`M${f(x + 0.5)} ${f(y - 5.6)}Q${f(x - 2.6)} ${f(y + 2)} ${f(x + 1)} ${f(y + 8)}`, 1.2, [0.05, 0.5]);
  }
  s += carved(`M${rail[0].join(" ")}Q${rail[1].join(" ")} ${rail[2].join(" ")}`, 1, [0.05, 0.05]);
  // The figurehead and a cannon at the bow.
  s += blot("M10.4 40.4 L5 40.8 Q4 42.4 5 44 L10.4 43.6 Z");
  s += carved("M13.6 39.4 C10.4 38 8.4 35 7.4 30.4", 3.6, [0.02, 0.02]);
  s += `<circle cx="6.2" cy="26.6" r="4.8" fill="${PAPER}"/>` + blot(ringD(6.2, 26.6, 4.8, 4.8, 1.4) + orbShade(6.2, 26.6, 4.8, { lx: -0.6, ly: -0.8, lit: 0.72, angle: 50, step: 1.2, w: 0.45, seed: 2 }));
  s += `<circle cx="4.4" cy="25.8" r="1.1" fill="${INK}"/>`;
  s += `<circle cx="10.2" cy="23.4" r="2.8" fill="${PAPER}"/>` + blot(ringD(10.2, 23.4, 2.8, 2.8, 1.1)) + pen(curl(10.2, 23.4, 2.2, -Math.PI / 2, 1.4, 1, 20), 0.8, { taper: [0.05, 0.5] });
  // Spray at the bow.
  s += solid("M6 52 q1.6 -5 4 -2.6 q1 -3.6 3.4 -1.2 q2 -2.6 3.2 1 q2.6 0.8 1.4 2.8 Z", 1);
  return `<g transform="translate(64 0) scale(-1 1)">${s}</g>`;
}

const SCENES = {
  "east-blue": eastBlue,
  alabasta,
  skypiea: skyIsland,
  water7,
  "thriller-bark": thrillerBark,
  "summit-war": summitWar,
  "fishman-island": fishMan,
  dressrosa,
  "whole-cake": wholeCake,
  wano,
  egghead,
  elbaf,
};

// An arc's scene, scaled so its 164 units of height fill `h` pixels and
// widened to fill `w`.
export function vignette(arcId, w, h, p) {
  const draw = SCENES[arcId];
  if (!draw || w <= 0 || h <= 0) return "";
  const s = h / 164;
  return `<g transform="scale(${f(s * 1000) / 1000})">${draw(w / s, p)}</g>`;
}
