// The colour page at the front: a caravel with a ram's head breaking over a
// swell, seen from the waterline.
import { Art, INK, PAPER, lerp, noise1, poly, rng } from "./ink.mjs";
import { C, gull, horn, mirror, skull, swells } from "./parts.mjs";

// The ship, bow on, about 640 wide and 1200 tall around (0, 0).
export function ship(art) {
  const rope = C.woodShade;
  // Mast, flag and lookout.
  art.shape("M-13 -770 H13 L18 -60 H-18 Z", { c: C.wood, s: C.woodShade, sh: [9, 0], w: 5 });
  art.shape("M10 -768 C56 -806 104 -734 158 -762 C184 -775 200 -772 214 -764 C202 -742 206 -716 222 -692 C196 -704 176 -694 156 -682 C104 -652 58 -716 12 -676 Z", { c: INK, w: 4 });
  art.group("translate(104 -722) rotate(-8)", (a) => skull(a, 23, { w: 1.6, bones: false, hatch: false }));
  art.line("M30 -742 C62 -762 84 -744 100 -754 M150 -690 C172 -704 186 -708 200 -706", 3, { c: PAPER });
  art.shape("M-22 -776 a22 14 0 0 1 44 0 l-6 12 h-32 z", { c: C.straw, s: C.strawShade, sh: [8, 2], w: 4 });

  // Rope ladders down to the deck, behind the sails.
  mirror(art, (a) => {
    a.line("M10 -640 L292 40 M12 -640 L236 40 M11 -640 L180 40", 4.5, { c: INK, ends: 0.7 });
    let rungs = "";
    for (let i = 1; i < 15; i++) {
      const t = i / 15;
      rungs += `M${lerp(11, 180, t)} ${lerp(-640, 40, t)}Q${lerp(11, 236, t)} ${lerp(-640, 40, t) + 5} ${lerp(11, 292, t)} ${lerp(-640, 40, t)}`;
    }
    a.line(rungs, 3, { ends: 0.6 });
  });

  // Topsail.
  const top = "M-152 -590 Q0 -616 152 -590 C196 -546 214 -496 204 -446 Q104 -490 0 -492 Q-104 -490 -204 -446 C-214 -496 -196 -546 -152 -590 Z";
  art.shape(top, { c: C.sail, s: C.sailShade, sh: [26, 14], w: 6, h: { sh: [30, 16], a: 62, g: 9, w: 2.6, r: 0.5 } });
  art.line("M-76 -600 C-96 -560 -104 -520 -100 -484 M0 -604 C-3 -566 -3 -526 0 -494 M76 -600 C96 -560 104 -520 100 -484", 3, { ends: 0.15 });
  art.shape("M-172 -604 Q0 -632 172 -604 L172 -588 Q0 -616 -172 -588 Z", { c: C.wood, s: C.woodShade, sh: [0, 7], w: 5 });
  art.shape("M-60 -676 Q0 -662 60 -676 L46 -622 Q0 -610 -46 -622 Z", { c: C.woodPale, s: C.wood, sh: [16, 4], w: 5.5 });
  art.line("M-30 -668 L-24 -618 M0 -665 V-614 M30 -668 L24 -618", 3.4);
  art.shape("M-68 -690 Q0 -676 68 -690 L66 -674 Q0 -660 -66 -674 Z", { c: C.wood, s: C.woodShade, sh: [0, 6], w: 5 });

  // Main sail, full of wind.
  const main = "M-266 -436 Q0 -474 266 -436 C338 -350 366 -216 326 -84 Q172 -150 0 -156 Q-172 -150 -326 -84 C-366 -216 -338 -350 -266 -436 Z";
  art.shape(main, {
    c: C.sail, s: C.sailShade, sh: [46, 22], w: 8, h: { sh: [52, 26], a: 58, g: 10, w: 3.2, r: 0.55 },
    inner: (a) => {
      // The yard's shadow, and creases pulling away from its lashings.
      let d = "";
      const r = rng(5);
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const x = lerp(-262, 262, t);
        const y = -436 - Math.sin(t * Math.PI) * 19;
        const L = 24 + r() * 52;
        d += `M${x} ${y}q${(x / 262) * 6} ${L * 0.5} ${(x / 262) * 16} ${L}`;
      }
      a.line(d, 5, { ends: 0.05 });
    },
  });
  art.line("M-150 -452 C-196 -360 -206 -250 -186 -132 M150 -452 C196 -360 206 -250 186 -132", 3.6, { ends: 0.15 });
  art.line("M-300 -118 C-270 -190 -262 -240 -270 -300 M300 -118 C274 -180 268 -220 274 -262 M-92 -150 C-88 -176 -92 -196 -104 -212 M100 -150 C96 -180 100 -200 112 -218", 4, { ends: 0.05 });
  art.group("translate(0 -334) scale(1.06 1)", (a) => skull(a, 88, { w: 5.5 }));
  art.shape("M-296 -452 Q0 -494 296 -452 L294 -430 Q0 -472 -294 -430 Z", { c: C.wood, s: C.woodShade, sh: [0, 9], w: 6.5 });
  mirror(art, (a) => a.line("M322 -88 C330 -40 314 0 286 34 M200 -462 l-10 40 M100 -472 l-6 42 M270 -454 l-10 36", 4.5, { c: INK, ends: 0.6 }));

  // Hull, seen from below the bow.
  const hull = "M0 -66 C-96 -40 -190 -14 -276 2 C-292 86 -272 188 -206 282 C-160 348 -92 402 0 424 C92 402 160 348 206 282 C272 188 292 86 276 2 C190 -14 96 -40 0 -66 Z";
  art.shape(hull, {
    c: C.wood, s: C.woodShade, sh: [70, 6], w: 9,
    inner: (a) => {
      a.fill("M0 -80 C120 -40 200 0 300 0 V300 C200 420 60 430 0 430 Z", [C.woodShade, "none"]);
      a.fill("M0 -80 C80 -50 150 -24 226 -6 C236 90 214 190 150 280 C110 340 60 380 0 400 Z", ["#A85A20", "none"]);
      // Planks bending round to the stem.
      mirror(a, (m) => {
        let d = "";
        for (let i = 0; i < 9; i++) {
          const y = 36 + i * 42;
          d += `M4 ${y + 16}C-110 ${y + 2} -200 ${y - 16} -300 ${y - 40 - i * 6}`;
        }
        m.line(d, 4, { ends: 0.4 });
        let g = "";
        const r = rng(8);
        for (let i = 0; i < 46; i++) {
          const x = -20 - r() * 235;
          const y = 50 + r() * 330;
          const L = 18 + r() * 46;
          g += `M${x} ${y + x * 0.12}q${-L / 2} ${-L * 0.04} ${-L} ${-L * 0.16}`;
        }
        m.line(g, 2.4, { ends: 0.05 });
        m.line("M-128 58 V92 M-232 74 V106 M-70 146 V184 M-176 168 V200 M-118 240 V276", 3.2, { ends: 0.6 });
      });
      if (!a.color) a.hatch("M22 -80 C120 -40 200 0 300 0 V300 C200 420 60 430 22 430 Z", { all: true, a: 78, g: 11, w: 2.6, seed: 6, keep: (x, y) => y < 250 - x * 0.4 || x > 120 });
      a.fill("M-40 -20 L40 -20 L58 60 C40 84 -10 90 -44 66 Z", INK);
      // Deep shadow under the rail and down the turn of the hull.
      a.hatch(hull, { sh: [60, -4], a: 74, g: 8.5, w: 4.6, r: 0.6, seed: 4 });
      a.fill("M-300 8 C-190 -6 -96 -34 0 -58 C96 -34 190 -6 300 8 V26 C190 20 96 -8 0 -30 C-96 -8 -190 20 -300 26 Z", INK);
    },
  });
  // Rail: a thick pale moulding.
  art.shape("M0 -98 C-100 -70 -196 -42 -290 -28 C-298 -12 -296 2 -288 10 C-194 -4 -98 -30 0 -58 C98 -30 194 -4 288 10 C296 2 298 -12 290 -28 C196 -42 100 -70 0 -98 Z", { c: C.cream, s: C.creamShade, sh: [4, 14], w: 7 });
  mirror(art, (a) => {
    // Gun ports.
    a.shape("M-206 96 L-132 110 L-134 184 L-204 166 Z", { c: C.woodPale, s: C.wood, sh: [6, 6], w: 6 });
    a.fill("M-196 108 L-142 119 L-144 173 L-195 159 Z", INK);
    a.shape("M-168 114 a27 27 0 1 0 .1 0 Z", { c: C.steel, s: C.steelShade, sh: [7, 8], w: 5.5 });
    a.fill("M-169 127 a15 15 0 1 0 .1 0 Z", INK);
    a.line("M-186 128 q6 -8 14 -8", 4, { c: PAPER });
  });
  // Stem post.
  art.shape("M-15 -70 H15 C17 100 15 280 8 436 H-8 C-15 280 -17 100 -15 -70 Z", { c: C.cream, s: C.creamShade, sh: [10, 0], w: 6.5, h: { sh: [11, 0], a: 8, g: 11, w: 2.6 } });

  // The ram.
  mirror(art, (a) => {
    a.shape("M-66 -96 C-110 -92 -146 -74 -160 -48 C-124 -40 -86 -48 -58 -66 Z", { c: C.cream, s: C.creamShade, sh: [4, 8], w: 5.5 });
    a.line("M-78 -78 C-104 -74 -126 -66 -142 -54", 3);
  });
  const face = "M0 -214 C56 -214 86 -178 82 -128 C79 -92 62 -66 54 -36 C46 -6 28 14 0 14 C-28 14 -46 -6 -54 -36 C-62 -66 -79 -92 -82 -128 C-86 -178 -56 -214 0 -214 Z";
  art.shape(face, { c: PAPER, s: C.creamShade, sh: [20, 12], w: 7, h: { sh: [20, 12], a: 30, g: 8, w: 2.8, r: 0.5 } });
  mirror(art, (a) => {
    a.fill("M-46 -128 C-30 -138 -16 -126 -16 -104 C-16 -84 -30 -78 -42 -86 C-54 -96 -58 -118 -46 -128 Z", INK);
    a.fill("M-40 -120 a8 8 0 1 0 .1 0 Z", PAPER);
    a.line("M-64 -140 C-48 -156 -28 -152 -12 -134", 8, { ends: 0.3 });
    a.fill("M-20 -20 C-12 -26 -6 -20 -8 -10 C-14 -6 -22 -12 -20 -20 Z", INK);
  });
  art.line("M-34 -6 C-22 4 -10 2 0 -6 C10 2 22 4 34 -6", 4.5, { ends: 0.2 });
  mirror(art, (a) => horn(a, -112, -132, 84, { from: -38, turns: 1.42, dir: -1, w: 6 }));
  art.puffs([[-46, -206, 24], [44, -208, 24], [-20, -222, 28], [18, -226, 30], [0, -204, 26]], { c: C.cream, s: C.creamShade, w: 6, seed: 4, curls: 1 });
}

// A mass of foam along a curve.
export function foam(art, pts, r0, r1, seed, opts = {}) {
  const r = rng(seed);
  const blobs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const L = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.round(L / (lerp(r0, r1, 0.4) * 0.8)));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const s = lerp(r0, r1, r() ** 1.4);
      blobs.push([lerp(ax, bx, t) + (r() - 0.5) * r0, lerp(ay, by, t) + (r() - 0.5) * r0 * 1.4, s]);
    }
  }
  return art.puffs(blobs, { c: C.foam, s: C.foamShade, w: 6, seed, curls: 0.45, sh: 0.4, ...opts });
}

// One big breaker, curling over to the right. Drawn in a 900 x 640 box with
// the foot of the wave along the bottom.
export function breaker(art) {
  const body = "M-80 700 V330 C40 190 210 84 400 86 C560 88 668 170 660 286 C656 330 632 352 604 356 C616 300 586 244 516 236 C420 226 366 306 392 404 C420 508 540 588 720 612 L900 632 V700 Z";
  art.shape(body, {
    c: C.sea, s: C.seaDeep, sh: [-30, -26], w: 9,
    inner: (a) => {
      a.fill("M392 404 C366 306 420 226 516 236 C440 250 420 330 446 410 C480 500 600 570 760 600 C600 600 420 520 392 404 Z", [C.seaLight, PAPER]);
      if (!a.color) a.fill("M-80 700 V420 C40 260 200 170 350 160 C300 220 290 330 330 430 C380 550 500 620 640 640 V700 Z", INK);
      // Streaks that climb the back of the wave and fold over the crest.
      let d = "";
      const r = rng(3);
      for (let i = 0; i < 15; i++) {
        const t = i / 14;
        const k = lerp(0, 1, t);
        d += `M${-80 + k * 380 + r() * 20} ${640 - k * 10}C${-20 + k * 330} ${430 + k * 40} ${120 + k * 180} ${230 + k * 60} ${300 + k * 90 + r() * 30} ${150 + k * 80 + r() * 20}`;
      }
      a.line(d, 7, { c: [C.seaLight, PAPER], ends: 0.02 });
      a.line("M420 180 C520 170 610 220 622 310 M360 200 C420 170 500 180 560 214 M470 140 C560 150 640 200 644 280", 7, { c: [C.foamShade, INK], ends: 0.02 });
      a.line("M470 420 C520 500 640 560 780 590 M450 330 C450 420 520 500 620 545", 4, { c: INK, ends: 0.02 });
    },
  });
  foam(art, [[-90, 330], [40, 206], [200, 104], [390, 74], [540, 96], [650, 190], [672, 300]], 20, 46, 12, { w: 7 });
  foam(art, [[640, 330], [612, 372]], 14, 24, 5, { w: 6 });
  art.spray(600, 150, 22, 90, 330, -75, 20, { size: 13, w: 5, seed: 4 });
  art.spray(610, 380, 9, 30, 170, 50, 125, { size: 12, w: 5, seed: 9 });
}

// A towering summer cloud. Heads are stacked from the back to the front, so
// each one is outlined against the one behind it.
export function tower(art, x, y, s, seed, { flip = 1, heads = HEADS, w = 6 } = {}) {
  const r = rng(seed);
  const groups = heads.map(([bx, by, br]) => {
    const blobs = [[x + bx * s * flip, y + by * s, br * s]];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (-0.08 + (i / (n - 1)) * 1.16) + (r() - 0.5) * 0.25;
      const k = br * s * (0.26 + r() * 0.2);
      blobs.push([x + (bx + Math.cos(a) * br * 0.84) * s * flip, y + (by + Math.sin(a) * br * 0.84) * s, k]);
    }
    return blobs;
  });
  art.puffs(groups.flat(), { c: C.cloud, w: w * 1.35, seed, curls: 0 });
  groups.forEach((blobs, i) => art.puffs(blobs, { c: C.cloud, s: C.cloudShade, w: w * 0.72, seed: seed + i, curls: 0, sh: 0.5 }));
}
const HEADS = [[120, -330, 74], [30, -290, 84], [190, -230, 88], [80, -180, 124], [-90, -170, 96], [240, -80, 104], [-190, -60, 92], [10, -40, 140], [320, 20, 84], [-290, 30, 70], [160, 40, 112], [-120, 50, 104], [400, 60, 54], [-370, 66, 44]];

// Sky: flat colour, paler toward the sea, with speed lines closing in on the
// ship and clouds standing on the horizon.
export function heroBack(art, { horizon, sun, clouds, lines = 90 }) {
  const { w, h } = art;
  const r = rng(12);
  art.fill(`M0 0H${w}V${h}H0Z`, C.sky);
  // Bands of paler sky with loose, brushy edges.
  [["#5FBFEA", 0.42], ["#93D5F1", 0.6], ["#C7EBF8", 0.78]].forEach(([c, k], i) => {
    let d = `M-20 ${horizon + 40}V${horizon * k}`;
    let x = -20;
    while (x < w) {
      const L = 90 + r() * 260;
      const dy = (r() - 0.5) * 16;
      d += `q${L / 2} ${-14 + dy} ${L} 0t${40 + r() * 60} ${(i % 2 ? 1 : -1) * 3}`;
      x += L + 70;
    }
    art.fill(`${d}V${horizon + 40}Z`, c);
  });
  art.focus(sun[0], sun[1], w * 0.36, h * 0.4, lines, { seed: 5, w: 5, c: PAPER, vary: 0.5 });
  for (const [x, y, s, seed, opts] of clouds) tower(art, x, y, s, seed, opts);
}

export { Art, C, INK, PAPER, gull, noise1, poly, swells };
