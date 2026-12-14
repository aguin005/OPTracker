import { INK, PAPER, burst, cloud, curl, f, focusLines, gulls, hatch, rng, seaRows, speedLines, stipple, tone } from "./pen";

// The page's pen-and-ink illustrations, drawn to fit whatever size their
// panel turns out to be. Each returns the inside of an <svg>, and `p` is a
// prefix that keeps the ids of its patterns and clip paths unique.

const line = (w = 1.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const ink = (d, w = 1.6, extra = "") => `<path d="${d}" fill="none" ${line(w)} stroke-linecap="round" ${extra}/>`;

// ---------- The splash at the top of the page ----------

// A ship under full sail beside banks of curling cloud, open sea in rows of
// little arches, and a curling black wave in the foreground. Drawn on a
// 364 x 444 base and stretched sideways by keeping the ship to the right and
// the wave to the left, so it fills wide screens without distorting.
export function splash(w, h, p) {
  const k = h / 444;
  const horizon = 250 * k;
  const dx = w - 364 * k - (w > 600 ? w * 0.05 : 0);
  let s = `<defs>${tone(`${p}t`, 0.95)}
<linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.2" stop-color="#f2f2f2"/><stop offset="0.4" stop-color="#c9c9c9"/><stop offset="0.58" stop-color="#8a8a8a"/><stop offset="0.74" stop-color="#454545"/><stop offset="0.88" stop-color="#151515"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="${p}m"><rect width="${f(w)}" height="${f(200 * k)}" fill="url(#${p}f)"/></mask>
<clipPath id="${p}s1"><path d="M240 182 L284 184 Q290 210 284 236 L240 234 Q232 208 240 182 Z"/></clipPath>
<clipPath id="${p}s2"><path d="M208 206 L248 208 Q254 228 248 250 L208 248 Q200 228 208 206 Z"/></clipPath>
<clipPath id="${p}s3"><path d="M246 140 L278 142 Q282 160 278 176 L246 174 Q240 157 246 140 Z"/></clipPath>
</defs>`;
  s += `<rect width="${f(w)}" height="${f(h)}" fill="${PAPER}"/>`;
  // Screentone sky, fading out smoothly toward the horizon.
  s += `<rect width="${f(w)}" height="${f(200 * k)}" fill="url(#${p}t)" mask="url(#${p}m)" opacity="0.9"/>`;

  // Small clouds far off to the left, and on wide screens a few more between.
  s += `<g transform="scale(${f(k * 100) / 100})">`;
  s += cloud([[40, 238, 11, 0], [60, 230, 13, "l"], [82, 240, 10, 0], [24, 244, 8, 0], [70, 244, 9, 0]], { sw: 1.3 });
  if (w > 560) {
    const mx = (w * 0.42) / k;
    s += cloud([[mx, 226, 10, 0], [mx + 18, 218, 12, "l"], [mx + 38, 228, 9, 0], [mx + 26, 232, 8, 0]], { sw: 1.3 });
  }
  s += `</g>`;

  // The ship and the big cloud banks behind it.
  s += `<g transform="translate(${f(dx)} 0) scale(${f(k * 100) / 100})">`;
  s += cloud(
    [[356, 150, 26, 0], [334, 166, 22, "l"], [312, 152, 18, "l"], [292, 172, 20, 0], [348, 196, 30, 0], [316, 198, 26, "l"], [282, 204, 22, "l"], [258, 216, 18, 0], [236, 230, 14, "l"], [214, 240, 11, 0], [300, 232, 24, 0], [340, 236, 22, 0], [268, 240, 16, 0], [384, 210, 28, 0], [400, 176, 24, "l"]],
    { sw: 1.7 }
  );
  s += ink("M228 238 l6 -5 M236 240 l6 -5 M244 241 l6 -5 M300 240 l6 -5 M308 241 l6 -5 M316 241 l6 -5 M324 240 l6 -5", 0.9);
  s += `</g>`;

  // The sea covers the bottoms of the clouds.
  s += `<rect y="${f(horizon)}" width="${f(w)}" height="${f(h - horizon)}" fill="${PAPER}"/>`;
  s += `<path d="M0 ${f(horizon)}H${f(w)}" stroke="${INK}" stroke-width="1.3"/>`;
  s += ink(seaRows(0, w, horizon, h, 7), 1.05);

  s += `<g transform="translate(${f(dx)} 0) scale(${f(k * 100) / 100})">`;
  s += `<g class="art-gulls">${gulls([[146, 192, 1.25], [172, 176, 1], [126, 206, 0.75]], 1.6)}</g>`;
  s += `<g class="art-ship">`;
  s += ink("M262 126 L304 262 M262 126 L228 160 M228 160 L172 263 M262 126 L196 272", 0.8);
  s += ink("M228 278 V158 M262 280 V120 M192 276 L168 262", 2.4);
  s += `<path d="M172 262 Q194 214 226 168 L224 250 Z" fill="${PAPER}" ${line(1.5)}/>`;
  const sails = [
    [`${p}s3`, "M246 140 L278 142 Q282 160 278 176 L246 174 Q240 157 246 140 Z", [246, 140, 282, 176]],
    [`${p}s1`, "M240 182 L284 184 Q290 210 284 236 L240 234 Q232 208 240 182 Z", [236, 182, 290, 236]],
    [`${p}s2`, "M208 206 L248 208 Q254 228 248 250 L208 248 Q200 228 208 206 Z", [200, 206, 254, 250]],
  ];
  for (const [id, d, [x0, y0, x1, y1]] of sails) {
    s += `<path d="${d}" fill="${PAPER}" ${line(1.7)}/>`;
    s += `<path d="${hatch(x1 - 16, y0, x1 + 4, y1, 2.6, 80)}" stroke="${INK}" stroke-width="0.8" clip-path="url(#${id})"/>`;
    s += ink(`M${x0 + 6} ${f((y0 + y1) / 2)} q${f((x1 - x0) * 0.35)} -3 ${f((x1 - x0) * 0.6)} 0`, 0.8);
  }
  s += ink("M240 140 H284 M234 182 H290 M206 206 H254 M212 168 H244", 2.2);
  s += `<path d="M214 168 L242 170 Q246 186 242 200 L214 198 Q208 183 214 168 Z" fill="${PAPER}" ${line(1.7)}/>`;
  // A plain skull and crossbones on the flag.
  s += `<path d="M262 112 Q274 107 288 112 L286 128 Q273 124 262 128 Z" fill="${INK}"/>`;
  s += `<circle cx="274" cy="117" r="3.1" fill="${PAPER}"/><path d="M268.5 123.5 L279.5 127 M279.5 123 L268.5 127" stroke="${PAPER}" stroke-width="1.3" stroke-linecap="round"/><path d="M272.6 116.6 h0.1 M275.4 116.6 h0.1" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
  s += `<path d="M190 275 L290 278 L303 260 L309 264 L301 301 L214 303 Q200 293 190 275 Z" fill="${INK}"/>`;
  s += `<path d="M199 284 Q250 290 301 283 M206 293 Q252 298 299 292" stroke="${PAPER}" stroke-width="1.1" fill="none"/>`;
  s += `<path d="M291 268 h4 v5 h-4 z M298 266 h4 v5 h-4 z" fill="${PAPER}"/>`;
  s += `<path d="M194 270 L290 273 M200 270.2 v5 M212 270.6 v5 M224 271 v5 M236 271.3 v5 M248 271.7 v5 M260 272 v5 M272 272.4 v5 M284 272.8 v5" stroke="${INK}" stroke-width="1.1"/>`;
  s += `<path d="M178 304 q4 -16 12 -8 q2 -12 10 -5 q4 -10 10 0 q5 -6 8 4 q8 2 4 10 Z" fill="${PAPER}" ${line(1.5)}/>`;
  s += ink("M184 288 a1.6 1.6 0 1 0 0.1 0 M176 294 a1.2 1.2 0 1 0 0.1 0 M196 282 a1.4 1.4 0 1 0 0.1 0 M170 300 a1 1 0 1 0 0.1 0", 1.2);
  s += ink("M302 304 q18 3 34 1 M300 310 q24 4 50 1 M214 308 q-20 4 -40 2", 1.3);
  s += `</g></g>`;

  // The curling black wave in the foreground.
  s += `<g transform="scale(${f(k * 100) / 100})">`;
  s += `<path d="M0 444 V360 C26 336 70 324 108 332 C142 340 160 366 146 388 C136 402 116 404 108 392 C122 388 126 372 114 364 C98 354 72 362 64 384 C54 412 80 432 128 430 C176 428 210 414 252 418 C300 422 336 434 364 444 Z" fill="${INK}"/>`;
  s += `<path d="M12 380 C30 360 60 348 92 350 M8 400 C28 380 50 372 74 372 M20 426 C40 404 46 394 52 384 M140 420 C170 414 200 410 232 414 M160 432 C190 426 230 424 264 428" stroke="${PAPER}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M102 331 q8 -10 14 -2 q4 -9 11 -1 q6 -6 9 4 q7 -2 6 8 q8 3 2 10 q-10 -4 -16 -2 q-10 -8 -26 -17 Z" fill="${PAPER}" ${line(1.4)}/>`;
  s += ink("M118 318 a1.6 1.6 0 1 0 0.1 0 M132 322 a1.3 1.3 0 1 0 0.1 0 M146 330 a1.1 1.1 0 1 0 0.1 0 M108 320 a1 1 0 1 0 0.1 0 M154 342 a1.3 1.3 0 1 0 0.1 0", 1.2);
  s += `</g>`;
  return s;
}

// ---------- One small scene per arc ----------
// Each is drawn 164 units tall and W units wide, whatever W the panel needs.

function eastBlue(W, p) {
  let s = `<defs>${tone(`${p}t`, 0.8)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<rect width="${f(W)}" height="58" fill="url(#${p}t)" opacity="0.55"/>`;
  const sx = W * 0.66;
  s += `<circle cx="${f(sx)}" cy="40" r="14" fill="${PAPER}" ${line()}/>`;
  s += ink(`M${f(sx)} 18 V11 M${f(sx)} 62 V69 M${f(sx - 22)} 40 H${f(sx - 29)} M${f(sx + 22)} 40 H${f(sx + 29)} M${f(sx - 16)} 24 l-5 -5 M${f(sx + 16)} 24 l5 -5 M${f(sx - 16)} 56 l-5 5 M${f(sx + 16)} 56 l5 5`);
  s += cloud([[W * 0.12, 80, 10, 0], [W * 0.12 + 18, 74, 12, "l"], [W * 0.12 + 36, 82, 9, 0]], { sw: 1.3 });
  s += cloud([[W - 30, 80, 9, 0], [W - 14, 76, 11, "l"]], { sw: 1.3 });
  s += `<rect y="84" width="${f(W)}" height="80" fill="${PAPER}"/><path d="M0 84H${f(W)}" stroke="${INK}" stroke-width="1.2"/>`;
  s += ink(seaRows(0, W, 84, 164, 3, { g1: 1.4, g2: 0.2 }), 1);
  s += `<g transform="translate(${f(W * 0.34 - 88)} 0)">`;
  s += `<path d="M86 64 V102 M86 66 Q104 82 110 100 L86 100 Z" fill="${PAPER}" ${line(1.5)}/><path d="M84 70 Q72 86 70 100 L84 100 Z" fill="${PAPER}" ${line(1.5)}/>`;
  s += `<path d="M64 102 H116 L110 112 Q90 116 70 112 Z" fill="${INK}"/><path d="M86 62 l9 2 -9 3 z" fill="${INK}"/>`;
  s += ink("M60 116 q14 4 28 2 M98 118 q14 3 26 0", 1.2);
  s += `</g>`;
  s += gulls([[W - 44, 26, 1], [W - 30, 46, 0.75]], 1.4);
  return s;
}

function alabasta(W, p) {
  let s = `<defs>${tone(`${p}t`, 1.1, 4)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  const cx = W * 0.42;
  s += `<circle cx="${f(cx)}" cy="48" r="24" fill="url(#${p}t)" opacity="0.7"/><circle cx="${f(cx)}" cy="48" r="13" fill="${PAPER}" ${line()}/>`;
  if (W > 170) {
    const px = W * 0.78;
    s += `<path d="M${f(px - 34)} 104 L${f(px)} 62 L${f(px + 34)} 104 Z" fill="${PAPER}" ${line()}/>`;
    s += `<path d="M${f(px)} 62 L${f(px + 34)} 104 L${f(px + 6)} 104 Z" fill="url(#${p}t)"/>`;
  }
  s += `<path d="M0 104 C${f(W * 0.23)} 86 ${f(W * 0.46)} 84 ${f(W * 0.68)} 98 C${f(W * 0.8)} 90 ${f(W * 0.91)} 88 ${f(W)} 90 V164 H0 Z" fill="${PAPER}" ${line()}/>`;
  s += `<path d="M0 128 C${f(W * 0.27)} 110 ${f(W * 0.57)} 112 ${f(W)} 124 V164 H0 Z" fill="${PAPER}" ${line()}/>`;
  s += `<path d="${stipple(W * 0.27, 98, W * 0.68, 112, Math.round(W * 0.36), 4, 0.5)}${stipple(W * 0.62, 116, W, 132, Math.round(W * 0.36), 5, 0.5)}" fill="${INK}"/>`;
  s += ink(`M${f(W * 0.12)} 116 q12 -6 24 -2 M${f(W * 0.54)} 138 q14 -5 30 -1`, 1);
  s += ink(`M${f(W * 0.64)} 74 H${f(W * 0.93)} M${f(W * 0.71)} 82 H${f(W * 0.96)}`, 1.2);
  return s;
}

function skyIsland(W, p) {
  let s = `<defs>${tone(`${p}t`, 1.0)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<rect width="${f(W)}" height="164" fill="url(#${p}t)" opacity="0.6"/>`;
  s += `<path d="${focusLines(W - 64, 34, 70, 50, 80, 11, 600, 0.002, 0.005)}" fill="${INK}" opacity="0.9"/>`;
  const lobes = [];
  const r = rng(9);
  for (let x = 16, i = 0; x < W + 30; x += 40, i++) {
    lobes.push([x, i % 2 ? 124 : 142, 26 + r() * 4, i % 2 ? "l" : 0]);
    lobes.push([x + 20, 160, 26, 0]);
  }
  s += cloud(lobes, { sw: 1.8 });
  s += `<rect y="150" width="${f(W)}" height="14" fill="${PAPER}"/>`;
  s += `<g transform="translate(${f(W - 364)} 0) scale(1 0.83)">`;
  s += `<path d="M336 -4 L296 66 L318 66 L270 138 L290 138 L236 206 L320 118 L300 118 L348 48 L326 48 L372 -4 Z" fill="${INK}" stroke="${PAPER}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `</g>`;
  return s;
}

function water7(W, p) {
  let s = `<defs>${tone(`${p}t`, 0.9, 4)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  const windows = (x, y0, rows) => {
    let d = "";
    for (let i = 0; i < rows; i++) d += `M${x + 8} ${y0 + i * 18} h6 v8 h-6 z M${x + 18} ${y0 + i * 18} h6 v8 h-6 z`;
    return d;
  };
  const towers = [[0, 20], [W - 30, 8]];
  if (W > 200) towers.push([W * 0.5 - 15, 30]);
  for (const [x, top] of towers) {
    s += `<path d="M${f(x)} ${top} H${f(x + 30)} V96 H${f(x)} Z" fill="url(#${p}t)" ${line(1.4)}/>`;
    s += `<path d="${windows(x, top + 12, 2)}" fill="${PAPER}" ${line(1)}/>`;
  }
  s += `<path d="M0 70 H${f(W)} V84 H${f(W - 16)} A${f((W - 32) / 2)} 30 0 0 0 16 84 H0 Z" fill="${PAPER}" ${line()}/>`;
  let posts = "";
  for (let x = 24; x < W - 16; x += 16) posts += `M${f(x)} 70 v6`;
  s += ink(posts, 1.1);
  const span = Math.min(W, 170);
  const sx = span / 112;
  if (W > span) s += ink(seaRows(span - 20, W, 128, 164, 5, { g1: 1.4, g2: 0.3 }), 1);
  s += `<g transform="scale(${f(sx * 100) / 100} 1)">`;
  s += `<path d="M0 164 V120 C18 98 44 92 62 104 C76 112 76 128 64 132 C56 135 50 130 52 124 C58 126 62 120 58 116 C50 108 34 114 30 128 C26 146 50 156 80 150 C96 146 106 140 112 134 V164 Z" fill="${INK}"/>`;
  s += `<path d="M8 134 C18 118 32 110 46 110 M86 152 q12 -4 22 -12" stroke="${PAPER}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  s += `</g>`;
  s += ink(`M${f(58 * sx)} 100 a1.6 1.6 0 1 0 0.1 0 M${f(70 * sx)} 106 a1.3 1.3 0 1 0 0.1 0 M${f(66 * sx)} 94 a1.1 1.1 0 1 0 0.1 0`, 1.2);
  return s;
}

function thrillerBark(W) {
  let s = `<rect width="${f(W)}" height="164" fill="${INK}"/>`;
  const mx = W - 46;
  s += `<path d="M${f(mx)} 20 A26 26 0 1 0 ${f(mx + 24)} 60 A20 20 0 1 1 ${f(mx)} 20 Z" fill="${PAPER}"/>`;
  const bat = (x, y, k) =>
    `<path d="M${f(x)} ${y} q${4 * k} ${-5 * k} ${8 * k} ${-2 * k} q${2 * k} ${-3 * k} ${4 * k} 0 q${2 * k} ${-3 * k} ${4 * k} 0 q${4 * k} ${-3 * k} ${8 * k} ${2 * k} q${-6 * k} 0 ${-8 * k} ${4 * k} q${-4 * k} ${-3 * k} ${-8 * k} 0 q${-2 * k} ${-4 * k} ${-8 * k} ${-4 * k} Z" fill="${PAPER}"/>`;
  s += bat(W * 0.5, 40, 1.4) + bat(W * 0.63, 70, 1) + bat(W * 0.34, 62, 0.8);
  s += `<path d="M0 164 V128 C${f(W * 0.17)} 120 ${f(W * 0.34)} 124 ${f(W * 0.5)} 132 C${f(W * 0.67)} 140 ${f(W * 0.84)} 134 ${f(W)} 126 V164 Z" fill="#2A2A2A"/>`;
  const tree = (x, flip) => {
    const k = flip ? -1 : 1;
    return `M${f(x)} 164 V100 M${f(x)} 112 l${-12 * k} -14 M${f(x)} 104 l${12 * k} -12 l${6 * k} -4 M${f(x - 12 * k)} 98 l${-4 * k} -6`;
  };
  s += `<path d="${tree(26, false)}${tree(W - 30, true)}" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  const c = W * 0.5;
  s += `<path d="M${f(c)} 132 V60 M${f(c - 12)} 72 H${f(c + 12)} M${f(c - 10)} 92 H${f(c + 10)} M${f(c)} 60 l14 4 -14 4" stroke="${PAPER}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  s += `<path d="M${f(c - 10)} 74 q10 6 20 0 l-2 16 q-8 -4 -16 0 z" fill="none" stroke="${PAPER}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  return s;
}

function summitWar(W, p) {
  const c = W / 2;
  let s = `<defs>${tone(`${p}t`, 1.1, 4)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<path d="${focusLines(c, 68, 30, 26, 64, 21, 400, 0.004, 0.012)}" fill="${INK}"/>`;
  s += `<path d="${burst(c, 68, 54, 44, 14, 5, 0.3)}" fill="${PAPER}" ${line(2)}/>`;
  s += `<path d="${burst(c, 68, 30, 24, 10, 9, 0.3)}" fill="url(#${p}t)" ${line(1.5)}/>`;
  let wall = `M0 140 H${f(W)} V164 H0 Z`;
  for (let x = 8; x < W; x += 30) wall += `M${f(x)} 140 v-12 h11 v12 Z`;
  s += `<path d="${wall}" fill="${INK}"/>`;
  return s;
}

function fishMan(W) {
  let s = `<rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<path d="${hatch(0, 0, W, 164, 3.2, 0)}" stroke="${INK}" stroke-width="1.6"/>`;
  s += `<path d="${hatch(0, 0, W, 80, 3.2, 0)}" stroke="${PAPER}" stroke-width="0.9" opacity="0.6"/>`;
  const bubbles = [[0.23, 40, 14], [0.4, 70, 9], [0.3, 98, 6], [0.69, 36, 8], [0.74, 90, 18], [0.57, 126, 7], [0.86, 140, 5], [0.17, 140, 10], [0.92, 60, 6]];
  for (const [fx, y, r] of bubbles) {
    const x = fx * W;
    s += `<circle cx="${f(x)}" cy="${y}" r="${r}" fill="${PAPER}" ${line(1.4)}/>`;
    s += ink(`M${f(x - r * 0.5)} ${f(y - r * 0.2)} a${f(r * 0.55)} ${f(r * 0.55)} 0 0 1 ${f(r * 0.45)} ${f(-r * 0.4)}`, 1.1);
  }
  return s;
}

// A colosseum under a cage of strings coming down from the sky.
function dressrosa(W, p) {
  const c = W / 2;
  let s = `<defs>${tone(`${p}t`, 0.85)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<rect width="${f(W)}" height="96" fill="url(#${p}t)" opacity="0.45"/>`;
  let strings = "";
  for (let i = 0; i <= 22; i++) {
    const x = -0.3 * W + (i / 22) * 1.6 * W;
    strings += `M${f(c)} -160 L${f(x)} 164`;
  }
  s += `<path d="${strings}" stroke="${INK}" stroke-width="0.8"/>`;
  const half = Math.min(W * 0.42, 78);
  s += `<path d="M${f(c - half)} 150 V110 Q${f(c)} 96 ${f(c + half)} 110 V150 Z" fill="${PAPER}" ${line()}/>`;
  s += ink(`M${f(c - half)} 128 Q${f(c)} 116 ${f(c + half)} 128`, 1.2);
  let arches = "";
  for (let x = c - half + 5; x < c + half - 10; x += 13) {
    arches += `M${f(x)} 148 v-11 a4.5 4.5 0 0 1 9 0 v11 Z`;
    arches += `M${f(x + 1)} ${f(126)} v-7 a3.5 3.5 0 0 1 7 0 v7 Z`;
  }
  s += `<path d="${arches}" fill="${INK}"/>`;
  s += `<path d="M0 150 H${f(W)} V164 H0 Z" fill="${PAPER}" ${line(1.4)}/>`;
  s += `<path d="${stipple(0, 152, W, 164, Math.round(W * 0.3), 8, 0.5)}" fill="${INK}"/>`;
  for (const x of [W * 0.08, W * 0.92]) {
    s += `<circle cx="${f(x)}" cy="136" r="5" fill="${INK}"/>`;
    let petals = "";
    for (let a = 0; a < 12; a++) {
      const t = (a / 12) * Math.PI * 2;
      petals += `M${f(x + Math.cos(t) * 6)} ${f(136 + Math.sin(t) * 6)}L${f(x + Math.cos(t) * 10)} ${f(136 + Math.sin(t) * 10)}`;
    }
    s += ink(petals, 1.4) + ink(`M${f(x)} 141 V150`, 1.4);
  }
  return s;
}

// A castle built of stacked cake tiers, dripping icing, with swirling clouds.
function wholeCake(W, p) {
  const c = W / 2;
  let s = `<defs>${tone(`${p}t`, 0.8)}</defs><rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<rect width="${f(W)}" height="130" fill="url(#${p}t)" opacity="0.3"/>`;
  for (const [x, y, r] of [[W * 0.14, 34, 12], [W * 0.86, 50, 10]]) {
    s += `<circle cx="${f(x)}" cy="${y}" r="${r + 3}" fill="${PAPER}"/>`;
    s += ink(curl(x, y, r, 0, 1.6, 1, 34), 1.4);
  }
  const base = Math.min(W * 0.8, 140);
  const tiers = [[base, 114, 148], [base * 0.68, 86, 114], [base * 0.4, 62, 86]];
  for (const [width, top, bottom] of tiers) {
    const x0 = c - width / 2;
    const x1 = c + width / 2;
    s += `<path d="M${f(x0)} ${bottom} V${top} H${f(x1)} V${bottom} Z" fill="${PAPER}" ${line()}/>`;
    s += `<rect x="${f(x0)}" y="${top + 9}" width="${f(width)}" height="${f(Math.max(4, (bottom - top) * 0.3))}" fill="url(#${p}t)"/>`;
    let drip = `M${f(x0)} ${top}`;
    const n = Math.max(3, Math.round(width / 12));
    for (let i = 0; i < n; i++) {
      const a = x0 + (i / n) * width;
      const b = x0 + ((i + 1) / n) * width;
      drip += `L${f(a)} ${top + 4}Q${f((a + b) / 2)} ${top + 9 + (i % 2) * 3} ${f(b)} ${top + 4}`;
    }
    drip += `L${f(x1)} ${top}Z`;
    s += `<path d="${drip}" fill="${PAPER}" ${line(1.3)}/>`;
  }
  s += `<path d="M${f(c - 6)} 62 V44 H${f(c + 6)} V62 Z M${f(c - 9)} 44 L${f(c)} 28 L${f(c + 9)} 44 Z" fill="${PAPER}" ${line(1.4)}/>`;
  s += ink(`M${f(c)} 28 V18`, 1.4) + `<path d="M${f(c)} 18 l10 3 -10 3 z" fill="${INK}"/>`;
  s += `<path d="M${f(c - base / 2 - 10)} 150 H${f(c + base / 2 + 10)}" stroke="${INK}" stroke-width="2"/>`;
  s += ink(seaRows(0, W, 150, 164, 12, { g1: 1.2, g2: 0.3 }), 1);
  return s;
}

// A snow-capped mountain, a tiered castle on a cliff, and drifting petals.
function wano(W, p) {
  const m = W * 0.64;
  let s = `<defs>${tone(`${p}t`, 0.9)}<clipPath id="${p}m"><path d="M${f(m - 96)} 132 Q${f(m - 36)} 70 ${f(m - 12)} 30 L${f(m + 12)} 30 Q${f(m + 36)} 70 ${f(m + 96)} 132 Z"/></clipPath></defs>`;
  s += `<rect width="${f(W)}" height="164" fill="${PAPER}"/><rect width="${f(W)}" height="80" fill="url(#${p}t)" opacity="0.5"/>`;
  s += `<path d="M${f(m - 96)} 132 Q${f(m - 36)} 70 ${f(m - 12)} 30 L${f(m + 12)} 30 Q${f(m + 36)} 70 ${f(m + 96)} 132 Z" fill="${PAPER}" ${line()}/>`;
  s += `<path d="${hatch(m - 100, 64, m + 100, 134, 3, 70)}" stroke="${INK}" stroke-width="0.8" clip-path="url(#${p}m)"/>`;
  s += `<path d="M${f(m - 33)} 62 l8 6 6 -8 7 7 6 -6 6 8 7 -6 6 6 Q${f(m + 22)} 50 ${f(m + 12)} 30 L${f(m - 12)} 30 Q${f(m - 22)} 48 ${f(m - 33)} 62 Z" fill="${PAPER}" ${line(1.3)}/>`;
  const x = Math.max(28, W * 0.2);
  s += `<path d="M0 164 V118 Q${f(x - 10)} 108 ${f(x + 34)} 120 L${f(x + 44)} 164 Z" fill="${INK}"/>`;
  const roofs = [[30, 104], [22, 84], [14, 66]];
  for (const [half, y] of roofs) {
    s += `<path d="M${f(x - half + 6)} ${y + 18} V${y + 4} H${f(x + half - 6)} V${y + 18} Z" fill="${PAPER}" ${line(1.3)}/>`;
    s += `<path d="M${f(x - half - 4)} ${y + 6} Q${f(x)} ${y - 4} ${f(x + half + 4)} ${y + 6} L${f(x + half - 4)} ${y} Q${f(x)} ${y - 8} ${f(x - half + 4)} ${y} Z" fill="${INK}"/>`;
  }
  s += `<path d="M${f(x - 4)} 58 L${f(x)} 50 L${f(x + 4)} 58 Z" fill="${INK}"/>`;
  const r = rng(21);
  let petals = "";
  for (let i = 0; i < Math.round(W / 14); i++) {
    const px = r() * W;
    const py = 10 + r() * 120;
    const a = r() * 180;
    petals += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="3.2" ry="1.8" transform="rotate(${f(a)} ${f(px)} ${f(py)})" fill="${PAPER}" ${line(1)}/>`;
  }
  s += petals;
  s += `<rect y="140" width="${f(W)}" height="24" fill="${PAPER}"/><path d="M0 140 H${f(W)}" stroke="${INK}" stroke-width="1.2"/>`;
  s += ink(seaRows(0, W, 140, 164, 14, { g1: 1.2, g2: 0.3 }), 1);
  return s;
}

// A domed egg-shaped island floating over the sea, ringed by an orbit.
function egghead(W, p) {
  const c = W / 2;
  let s = `<defs>${tone(`${p}t`, 0.9)}<clipPath id="${p}e"><ellipse cx="${f(c)}" cy="66" rx="26" ry="34"/></clipPath></defs>`;
  s += `<rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<path d="${speedLines(0, W, 6, 40, Math.round(W / 9), 31)}" fill="${INK}" opacity="0.75"/>`;
  s += ink(`M${f(c - 54)} 80 A54 13 0 0 1 ${f(c + 54)} 80`, 1.3);
  s += `<ellipse cx="${f(c)}" cy="66" rx="26" ry="34" fill="${PAPER}" ${line(1.8)}/>`;
  s += `<rect x="${f(c + 4)}" y="30" width="26" height="72" fill="url(#${p}t)" clip-path="url(#${p}e)"/>`;
  s += ink(`M${f(c - 14)} 46 q6 -12 16 -14`, 1.4);
  s += ink(`M${f(c + 54)} 80 A54 13 0 0 1 ${f(c - 54)} 80`, 1.3);
  s += `<path d="M${f(c - 46)} 102 Q${f(c)} 92 ${f(c + 46)} 102 L${f(c + 20)} 122 L${f(c)} 132 L${f(c - 20)} 122 Z" fill="${INK}"/>`;
  s += `<ellipse cx="${f(c)}" cy="102" rx="46" ry="8" fill="${PAPER}" ${line(1.6)}/>`;
  for (const [x, y, k] of [[W * 0.15, 60, 5], [W * 0.84, 40, 4], [W * 0.9, 96, 3]]) {
    s += `<path d="M${f(x)} ${y - k * 2} Q${f(x)} ${y} ${f(x + k * 2)} ${y} Q${f(x)} ${y} ${f(x)} ${y + k * 2} Q${f(x)} ${y} ${f(x - k * 2)} ${y} Q${f(x)} ${y} ${f(x)} ${y - k * 2} Z" fill="${INK}"/>`;
  }
  s += cloud([[W * 0.1, 132, 11, 0], [W * 0.1 + 18, 128, 12, "l"], [W * 0.9 - 16, 130, 11, "l"], [W * 0.9, 134, 10, 0]], { sw: 1.3 });
  s += `<rect y="138" width="${f(W)}" height="26" fill="${PAPER}"/><path d="M0 138 H${f(W)}" stroke="${INK}" stroke-width="1.2"/>`;
  s += ink(seaRows(0, W, 138, 164, 16, { g1: 1.3, g2: 0.3 }), 1);
  return s;
}

// A giant tree rising out of the sea, with a longship at its roots for scale.
function elbaf(W, p) {
  const c = W * 0.58;
  let s = `<defs><clipPath id="${p}k"><path d="M${f(c - 20)} 140 C${f(c - 14)} 110 ${f(c - 12)} 80 ${f(c - 10)} 40 H${f(c + 10)} C${f(c + 12)} 80 ${f(c + 14)} 110 ${f(c + 22)} 140 Z"/></clipPath></defs>`;
  s += `<rect width="${f(W)}" height="164" fill="${PAPER}"/>`;
  s += `<path d="M${f(c - 20)} 140 C${f(c - 14)} 110 ${f(c - 12)} 80 ${f(c - 10)} 40 H${f(c + 10)} C${f(c + 12)} 80 ${f(c + 14)} 110 ${f(c + 22)} 140 Z" fill="${PAPER}" ${line(1.8)}/>`;
  s += `<path d="${hatch(c - 24, 40, c + 24, 140, 3.4, 88)}" stroke="${INK}" stroke-width="0.9" clip-path="url(#${p}k)"/>`;
  s += ink(`M${f(c - 20)} 140 q-10 -2 -18 2 M${f(c + 22)} 140 q10 -3 20 1`, 1.6);
  const lobes = [];
  const r = rng(5);
  for (let x = -10, i = 0; x < W + 20; x += 30, i++) lobes.push([x, 18 + (i % 2) * 14 + r() * 6, 24 + r() * 6, i % 3 === 1 ? "l" : 0]);
  lobes.push([c, 50, 26, 0], [c - 26, 46, 20, "l"], [c + 28, 48, 20, 0]);
  s += cloud(lobes, { sw: 1.7 });
  const lr = rng(6);
  let leaves = "";
  for (let i = 0; i < Math.round(W / 6); i++) {
    const x = lr() * W;
    const y = 4 + lr() * 44;
    leaves += `M${f(x)} ${f(y)} l3 -2`;
  }
  s += ink(leaves, 1);
  s += `<rect y="140" width="${f(W)}" height="24" fill="${PAPER}"/><path d="M0 140 H${f(W)}" stroke="${INK}" stroke-width="1.2"/>`;
  s += ink(seaRows(0, W, 140, 164, 18, { g1: 1.2, g2: 0.3 }), 1);
  const bx = Math.max(10, W * 0.08);
  s += `<path d="M${f(bx)} 136 Q${f(bx + 20)} 146 ${f(bx + 44)} 136 L${f(bx + 48)} 128 L${f(bx + 42)} 132 Q${f(bx + 22)} 138 ${f(bx + 4)} 132 L${f(bx - 2)} 126 Z" fill="${INK}"/>`;
  s += ink(`M${f(bx + 22)} 134 V104`, 1.6);
  s += `<path d="M${f(bx + 10)} 108 H${f(bx + 34)} V126 H${f(bx + 10)} Z" fill="${PAPER}" ${line(1.4)}/>`;
  s += ink(`M${f(bx + 10)} 114 H${f(bx + 34)} M${f(bx + 10)} 120 H${f(bx + 34)}`, 1.1);
  return s;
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
