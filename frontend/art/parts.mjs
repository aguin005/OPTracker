// Things that turn up in more than one drawing.
import { INK, PAPER, lerp, noise1, poly, rng } from "./ink.mjs";

export const C = {
  sky: "#35A7E3", skyDeep: "#1B7FC6", skyPale: "#BFE8F7", haze: "#E9F7FB",
  sea: "#0F6FB4", seaDeep: "#0A4A86", seaLight: "#3FA9DC", foam: "#FFFFFF", foamShade: "#A9DAF0",
  cloud: "#FFFFFF", cloudShade: "#BBDDF0",
  straw: "#FFC93C", strawShade: "#E79A1C", red: "#E3281E", redShade: "#A81318",
  wood: "#C9742E", woodShade: "#8E4517", woodPale: "#EBB46A", cream: "#FFF3D6", creamShade: "#EBC88D",
  sail: "#FFF8E6", sailShade: "#F0D3A0", leaf: "#58A83A", leafShade: "#2C7434", night: "#1C1A4A", violet: "#6C4BA6",
  steel: "#7E8DA3", steelShade: "#47546C", pink: "#F59AB5", pinkShade: "#D9608A",
};

const sym = (d) => d; // paths below are written for one side and mirrored with `mirror`

export function mirror(art, draw) {
  draw(art, 1);
  art.group("scale(-1 1)", (a) => draw(a, -1));
}

// Skull and crossbones, about 2 x 2 units of `r` around (0, 0).
export function skull(art, r, { bone = PAPER, line = INK, w = 4, bones = true, hatch = true } = {}) {
  const s = r / 100;
  const S = (d) => d.replace(/-?\d+(?:\.\d+)?/g, (n) => (Number(n) * s).toFixed(1));
  if (bones) {
    for (const f of [1, -1]) {
      const b = S(`M${-128 * f} 58 C${-150 * f} 40 ${-160 * f} 74 ${-138 * f} 82 C${-150 * f} 104 ${-118 * f} 112 ${-110 * f} 92 L${112 * f} -52 C${124 * f} -34 ${152 * f} -46 ${142 * f} -68 C${162 * f} -78 ${150 * f} -108 ${128 * f} -96 C${120 * f} -112 ${96 * f} -100 ${100 * f} -80 Z`);
      art.shape(b, { c: bone, w, line });
    }
  }
  const head = S("M0 -100 C58 -102 96 -62 96 -10 C96 16 84 34 66 44 L62 60 L-62 60 L-66 44 C-84 34 -96 16 -96 -10 C-96 -62 -58 -102 0 -100 Z");
  const jaw = S("M-60 50 C-58 84 -46 102 0 103 C46 102 58 84 60 50 Z");
  art.shape(jaw, { c: bone, w, line });
  art.shape(head, { c: bone, w, line, h: hatch ? { sh: [14 * s, 10 * s], a: 34, g: 6 * s + 1.5, w: 1.9 } : null });
  art.fill(S("M-44 -28 C-22 -32 -10 -14 -14 8 C-18 28 -56 28 -62 8 C-66 -10 -60 -26 -44 -28 Z M44 -28 C22 -32 10 -14 14 8 C18 28 56 28 62 8 C66 -10 60 -26 44 -28 Z M0 14 L12 36 L-12 36 Z"), line);
  art.line(S("M-52 66 Q0 80 52 66 M-34 62 V88 M-12 66 V97 M12 66 V97 M34 62 V88"), w * 0.75, { c: line });
}

// A curled horn: a spiral band that narrows as it winds in, with ridges.
export function horn(art, cx, cy, r, { from = -140, turns = 1.35, dir = 1, wide = 0.62, c = C.straw, s = C.strawShade, w = 5 } = {}) {
  const outer = [];
  const inner = [];
  const N = 60;
  const at = (t, k) => {
    const a = ((from + dir * 360 * turns * t) * Math.PI) / 180;
    const rr = r * lerp(1, 0.2, t ** 0.85) - k * r * wide * lerp(1, 0.12, t);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  };
  for (let i = 0; i <= N; i++) {
    outer.push(at(i / N, 0));
    inner.push(at(i / N, 1));
  }
  art.shape(poly([...outer, ...inner.reverse()]), { c, s, sh: [7, 9], w });
  let ridges = "";
  for (let i = 1; i < 13; i++) {
    const t = (i / 13) ** 1.15 * 0.9;
    const [x0, y0] = at(t, 0.04);
    const [x1, y1] = at(t + 0.018, 0.72);
    const [mx, my] = at(t + 0.03, 0.4);
    ridges += `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`;
  }
  art.line(ridges, w * 0.62, { ends: 0.5 });
}

// Rows of long pen strokes that follow the surface of the water.
export function swells(art, x0, x1, y0, y1, seed, { c = INK, w = 3, rows = 9, l = 90, keep = 0.75 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < rows; i++) {
    const t = (i + 0.5) / rows;
    const y = lerp(y0, y1, t ** 1.5);
    const k = 0.35 + t;
    let x = x0 + r() * l * k;
    while (x < x1) {
      const len = l * k * (0.5 + r());
      if (r() < keep) {
        const h = len * 0.09;
        d += `M${x} ${y + noise1(x / 90, seed) * 5 * k}q${len * 0.25} ${-h} ${len * 0.5} 0t${len * 0.5} 0`;
      }
      x += len * (1.2 + r() * 1.3);
    }
  }
  return art.line(d, w, { c, ends: 0.05 });
}

// A gull from the front: two bent wings and a body.
export function gull(art, x, y, s, tilt = 0, { c = PAPER, s2 = "#C9DCE8" } = {}) {
  art.group(`translate(${x} ${y}) rotate(${tilt}) scale(${s})`, (a) => {
    a.shape("M0 4 C-14 -10 -30 -22 -46 -16 C-60 -10 -72 2 -88 4 C-70 14 -56 10 -44 6 C-32 2 -16 8 -6 16 Q0 22 6 16 C16 8 32 2 44 6 C56 10 70 14 88 4 C72 2 60 -10 46 -16 C30 -22 14 -10 0 4 Z", { c, s: s2, sh: [0, -6], w: 5 });
    a.fill("M-60 5 C-70 12 -80 8 -88 4 C-76 2 -68 -4 -62 -8 Z M60 5 C70 12 80 8 88 4 C76 2 68 -4 62 -8 Z", INK);
  });
}

export { sym };
