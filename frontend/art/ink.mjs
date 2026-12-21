// The ink engine: turns plain SVG path data into drawings that look inked by
// hand. Outlines get heavier on the side away from the light, shadows are
// feathered with tapering hatch strokes, and every scene can be printed two
// ways from the same drawing: black and white, or in full colour.
//
// Only used by build.mjs to write the files in src/art/. The app itself just
// loads the finished images.

export const INK = "#0F0C0B";
export const PAPER = "#FFFFFF";

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Smooth 1D noise in -1..1.
function noise1(x, seed) {
  const h = (n) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
  const i = Math.floor(x);
  const t = x - i;
  return lerp(h(i), h(i + 1), t * t * (3 - 2 * t));
}

// ---------------------------------------------------------------- geometry

function arcToPoints(x0, y0, rx, ry, rot, large, sweep, x1, y1, out) {
  if (!rx || !ry) return out.push([x1, y1]);
  const phi = (rot * Math.PI) / 180;
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const dx = (x0 - x1) / 2;
  const dy = (y0 - y1) / 2;
  const xp = c * dx + s * dy;
  const yp = -s * dx + c * dy;
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const l = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (l > 1) {
    rx *= Math.sqrt(l);
    ry *= Math.sqrt(l);
  }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * yp * yp + ry * ry * xp * xp)));
  const cxp = (k * rx * yp) / ry;
  const cyp = (-k * ry * xp) / rx;
  const cx = c * cxp - s * cyp + (x0 + x1) / 2;
  const cy = s * cxp + c * cyp + (y0 + y1) / 2;
  const a0 = Math.atan2((yp - cyp) / ry, (xp - cxp) / rx);
  let da = Math.atan2((-yp - cyp) / ry, (-xp - cxp) / rx) - a0;
  if (sweep && da < 0) da += TAU;
  if (!sweep && da > 0) da -= TAU;
  const n = Math.max(6, Math.ceil((Math.abs(da) * Math.max(rx, ry)) / 4));
  for (let i = 1; i <= n; i++) {
    const a = a0 + (da * i) / n;
    out.push([cx + rx * Math.cos(a) * c - ry * Math.sin(a) * s, cy + rx * Math.cos(a) * s + ry * Math.sin(a) * c]);
  }
}

const cache = new Map();

// Path data to polylines: [{ pts, closed }]. Points sit about 3 units apart.
export function flatten(d) {
  if (cache.has(d)) return cache.get(d);
  const tok = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [];
  const subs = [];
  let cur = null;
  let i = 0;
  let cmd = "M";
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let px = 0;
  let py = 0;
  let prev = "";
  const num = () => parseFloat(tok[i++]);
  const start = () => {
    if (!cur) {
      cur = { pts: [[x, y]], closed: false };
      subs.push(cur);
    }
  };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    if (C === "Z") {
      if (cur) {
        cur.closed = true;
        const [fx, fy] = cur.pts[0];
        const [ex, ey] = cur.pts[cur.pts.length - 1];
        if (Math.hypot(fx - ex, fy - ey) < 0.05) cur.pts.pop();
        else {
          const n = Math.max(1, Math.round(Math.hypot(fx - ex, fy - ey) / 6));
          for (let k = 1; k < n; k++) cur.pts.push([lerp(ex, fx, k / n), lerp(ey, fy, k / n)]);
        }
      }
      x = sx;
      y = sy;
      cur = null;
      prev = "Z";
      continue;
    }
    if (C === "M") {
      x = ox + num();
      y = oy + num();
      sx = x;
      sy = y;
      cur = { pts: [[x, y]], closed: false };
      subs.push(cur);
      cmd = rel ? "l" : "L";
      prev = "M";
      continue;
    }
    start();
    if (C === "L" || C === "H" || C === "V") {
      const nx = C === "V" ? x : ox + num();
      const ny = C === "H" ? y : oy + num();
      const n = Math.max(1, Math.round(Math.hypot(nx - x, ny - y) / 6));
      for (let k = 1; k <= n; k++) cur.pts.push([lerp(x, nx, k / n), lerp(y, ny, k / n)]);
      x = nx;
      y = ny;
    } else if (C === "C" || C === "S") {
      const x1 = C === "S" ? (/[CS]/.test(prev) ? 2 * x - px : x) : ox + num();
      const y1 = C === "S" ? (/[CS]/.test(prev) ? 2 * y - py : y) : oy + num();
      const x2 = ox + num();
      const y2 = oy + num();
      const nx = ox + num();
      const ny = oy + num();
      const len = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(nx - x2, ny - y2);
      const n = clamp(Math.round(len / 4), 4, 90);
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        const u = 1 - t;
        cur.pts.push([
          u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * nx,
          u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ny,
        ]);
      }
      px = x2;
      py = y2;
      x = nx;
      y = ny;
    } else if (C === "Q" || C === "T") {
      const x1 = C === "T" ? (/[QT]/.test(prev) ? 2 * x - px : x) : ox + num();
      const y1 = C === "T" ? (/[QT]/.test(prev) ? 2 * y - py : y) : oy + num();
      const nx = ox + num();
      const ny = oy + num();
      const len = Math.hypot(x1 - x, y1 - y) + Math.hypot(nx - x1, ny - y1);
      const n = clamp(Math.round(len / 4), 4, 90);
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        const u = 1 - t;
        cur.pts.push([u * u * x + 2 * u * t * x1 + t * t * nx, u * u * y + 2 * u * t * y1 + t * t * ny]);
      }
      px = x1;
      py = y1;
      x = nx;
      y = ny;
    } else if (C === "A") {
      const rx = num();
      const ry = num();
      const rot = num();
      const la = num();
      const sw = num();
      const nx = ox + num();
      const ny = oy + num();
      arcToPoints(x, y, rx, ry, rot, la, sw, nx, ny, cur.pts);
      x = nx;
      y = ny;
    }
    prev = C;
  }
  cache.set(d, subs);
  return subs;
}

function area(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return a / 2;
}

function insidePoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export function bounds(polys) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const { pts } of polys) for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
}

// Even-odd test against a whole path, with a bounding box to skip fast.
export function insider(d) {
  const polys = flatten(d);
  const [x0, y0, x1, y1] = bounds(polys);
  return (x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    let c = false;
    for (const { pts } of polys) if (insidePoly(pts, x, y)) c = !c;
    return c;
  };
}

// ---------------------------------------------------------------- output

// Points to compact path data: whole tenths, relative steps.
function encode(pts, close = true) {
  let out = "";
  let lx = 0;
  let ly = 0;
  const f = (n) => {
    const s = (n / 10).toFixed(1).replace(/\.0$/, "").replace(/^(-?)0\./, "$1.");
    return s === "-0" ? "0" : s;
  };
  const join = (a, b) => a + (b[0] === "-" ? b : ` ${b}`);
  pts.forEach(([x, y], i) => {
    const ix = Math.round(x * 10);
    const iy = Math.round(y * 10);
    if (i === 0) out += `M${join(f(ix), f(iy))}`;
    else {
      const s = join(f(ix - lx), f(iy - ly));
      out += i === 1 ? `l${s}` : s[0] === "-" ? s : ` ${s}`;
    }
    lx = ix;
    ly = iy;
  });
  return out + (close ? "z" : "");
}

export const poly = (pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";

// Drops points that sit on a nearly straight line, which halves file size.
function simplify(pts, tol = 0.12) {
  if (pts.length < 4) return pts;
  const out = [pts[0]];
  let a = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[a];
    const [x2, y2] = pts[i + 1];
    const L = Math.hypot(x2 - x0, y2 - y0) || 1;
    let far = 0;
    for (let k = a + 1; k <= i; k++) far = Math.max(far, Math.abs((x2 - x0) * (y0 - pts[k][1]) - (x0 - pts[k][0]) * (y2 - y0)) / L);
    if (far > tol || L > 60) {
      out.push(pts[i]);
      a = i;
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// ---------------------------------------------------------------- the pen

// Splits a polyline wherever it turns sharply, so each side of a corner gets
// its own pen stroke.
function strokesOf({ pts, closed }, corner = 0.62) {
  const n = pts.length;
  if (n < 2) return [];
  const turn = (i) => {
    const a = pts[(i - 1 + n) % n];
    const b = pts[i];
    const c = pts[(i + 1) % n];
    let t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
    while (t > Math.PI) t -= TAU;
    while (t < -Math.PI) t += TAU;
    return Math.abs(t);
  };
  const cuts = [];
  for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) if (turn(i) > corner) cuts.push(i);
  if (closed) {
    if (!cuts.length) return [{ pts: [...pts, pts[0], pts[1]], loop: true }];
    return cuts.map((c, k) => {
      const e = cuts[(k + 1) % cuts.length];
      const run = [];
      let i = c;
      do {
        run.push(pts[i]);
        i = (i + 1) % n;
      } while (i !== e);
      run.push(pts[e]);
      return { pts: run, c0: true, c1: true };
    });
  }
  const at = [0, ...cuts, n - 1];
  return at.slice(1).map((e, k) => ({ pts: pts.slice(at[k], e + 1), c0: k > 0, c1: k < at.length - 2 }));
}

// One pen stroke as a filled outline. `side` is +1 or -1 when the line is
// the edge of a closed shape, and says which way is out.
function stroke(run, { w, side = 0, light = [-0.55, -0.83], weight = 0.55, ends = 0.12, wob = 0.35, seed = 1 }) {
  const { pts, loop, c0, c1 } = run;
  const n = pts.length;
  const len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = len[n - 1];
  if (L < 0.4) return "";
  const a = [];
  const b = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)];
    const q = pts[Math.min(n - 1, i + 1)];
    let tx = q[0] - p[0];
    let ty = q[1] - p[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const nx = -ty;
    const ny = tx;
    const t = len[i] / L;
    let k;
    if (side) {
      // Edges facing away from the light carry the weight.
      const facing = -(nx * side * light[0] + ny * side * light[1]);
      k = 1 - weight * 0.62 + weight * facing * 0.9;
    } else {
      k = 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 1.15) ** 0.85);
    }
    k *= 1 + 0.13 * noise1(len[i] / 23, seed) + 0.07 * noise1(len[i] / 7, seed + 9);
    if (!loop) {
      const e0 = clamp(len[i] / Math.min(L * 0.45, w * (c0 ? 2.2 : 9)), 0, 1);
      const e1 = clamp((L - len[i]) / Math.min(L * 0.45, w * (c1 ? 2.2 : 12)), 0, 1);
      k *= lerp(c0 ? 0.72 : ends, 1, Math.sin((e0 * Math.PI) / 2)) * lerp(c1 ? 0.72 : ends, 1, Math.sin((e1 * Math.PI) / 2));
    }
    const h = Math.max(0.12, (w * k) / 2);
    const ox = pts[i][0] + noise1(len[i] / 31, seed + 3) * wob;
    const oy = pts[i][1] + noise1(len[i] / 31, seed + 5) * wob;
    // Run corners a touch long, so the strokes cross instead of leaving gaps.
    let ex = 0;
    if (!loop && i === 0 && c0) ex = -h * 0.8;
    if (!loop && i === n - 1 && c1) ex = h * 0.8;
    a.push([ox + nx * h + tx * ex, oy + ny * h + ty * ex]);
    b.push([ox - nx * h + tx * ex, oy - ny * h + ty * ex]);
  }
  return encode([...simplify(a), ...simplify(b).reverse()]);
}

export function brush(d, w, opts = {}) {
  let out = "";
  let k = 0;
  for (const sub of flatten(d)) {
    const side = sub.closed && !opts.flat ? (area(sub.pts) > 0 ? -1 : 1) : 0;
    for (const run of strokesOf(sub, opts.corner)) out += stroke(run, { ...opts, w, side, seed: (opts.seed || 1) + 17 * ++k });
  }
  return out;
}

// Tapered line from a list of points, for one-off strokes.
const needle = (x0, y0, x1, y1, w0, w1) => {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = (-(y1 - y0) / L) * 0.5;
  const ny = ((x1 - x0) / L) * 0.5;
  return encode([[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]]);
};

// ---------------------------------------------------------------- the page

let uid = 0;

export class Art {
  constructor(w, h, { color = true, bg = null } = {}) {
    this.w = w;
    this.h = h;
    this.color = color;
    this.out = [];
    this.defs = [];
    this.id = (uid++).toString(36);
    this.n = 0;
    if (bg) this.fill(`M0 0H${w}V${h}H0Z`, bg);
  }

  // [colour, mono] pairs pick by print run. A plain colour prints as white in
  // black and white, unless it's the ink itself.
  tone(c) {
    if (Array.isArray(c)) return this.color ? c[0] : c[1];
    if (c === INK || c === PAPER) return c;
    return this.color ? c : PAPER;
  }

  raw(s) {
    this.out.push(s);
    return this;
  }

  fill(d, c, extra = "") {
    const t = this.tone(c);
    if (t && t !== "none") this.out.push(`<path d="${compact(d)}" fill="${t}"${extra}/>`);
    return this;
  }

  // Open pen lines, or a closed outline.
  line(d, w = 3, { c = INK, ...opts } = {}) {
    const t = this.tone(c);
    if (t && t !== "none") this.out.push(`<path d="${brush(d, w, opts)}" fill="${t}"/>`);
    return this;
  }

  clip(d) {
    const id = `k${this.id}${(this.n++).toString(36)}`;
    this.defs.push(`<clipPath id="${id}"><path d="${compact(d)}"/></clipPath>`);
    return id;
  }

  within(d, draw) {
    this.out.push(`<g clip-path="url(#${this.clip(d)})">`);
    draw(this);
    this.out.push("</g>");
    return this;
  }

  group(transform, draw) {
    this.out.push(`<g transform="${transform}">`);
    draw(this);
    this.out.push("</g>");
    return this;
  }

  // A solid thing: base colour, a shadow on the side away from the light,
  // feathered hatching in that shadow, and a weighted outline.
  //   c: colour, s: shadow colour, sh: [dx, dy] how far the shadow reaches,
  //   h: hatching ({ a: angle, g: gap, w: width, r: how far it feathers }),
  //   w: outline width (0 for none)
  shape(d, { c = PAPER, s = null, sh = [10, 12], h = null, w = 4, seed = 1, line = INK, inner = null, ...pen } = {}) {
    const cid = s || inner ? this.clip(d) : null;
    if (s && this.tone(s) !== this.tone(c)) {
      this.fill(d, s);
      this.out.push(`<g clip-path="url(#${cid})"><path d="${compact(d)}" transform="translate(${-sh[0]} ${-sh[1]})" fill="${this.tone(c)}"/></g>`);
    } else this.fill(d, c);
    if (h) this.hatch(d, { sh, seed, ...h });
    else if (s && !this.color && h !== false && this.tone(c) !== INK) this.hatch(d, { sh, seed, a: 48, g: 8.5, w: 2.5, r: 0.4 });
    if (inner) {
      this.out.push(`<g clip-path="url(#${cid})">`);
      inner(this);
      this.out.push("</g>");
    }
    if (w) this.line(d, w, { c: line, seed, ...pen });
    return this;
  }

  // Feathered hatching: parallel strokes that start heavy on the shadowed
  // edge of a shape and thin out toward the light.
  hatch(d, { sh = [10, 12], a = 40, g = 7, w = 2.2, r = 0.35, seed = 1, c = INK, all = false, keep = null } = {}) {
    const isIn = insider(d);
    const inShade = all ? isIn : (x, y) => isIn(x, y) && !isIn(x + sh[0], y + sh[1]);
    const [x0, y0, x1, y1] = bounds(flatten(d));
    const rad = (a * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const R = Math.hypot(x1 - x0, y1 - y0) / 2 + 2;
    const rand = rng(seed + 77);
    let out = "";
    for (let o = -R; o < R; o += g * (0.78 + rand() * 0.44)) {
      let from = null;
      const step = 1.5;
      const tilt = (rand() - 0.5) * 0.05;
      const dx = ux - uy * tilt;
      const dy = uy + ux * tilt;
      for (let t = -R; t <= R + step; t += step) {
        const x = cx - uy * o + dx * t;
        const y = cy + ux * o + dy * t;
        const on = t <= R && inShade(x, y) && (!keep || keep(x, y));
        if (on && from === null) from = t;
        if (!on && from !== null) {
          const to = t - step;
          const L = to - from;
          if (L > 2.5) {
            const p = (q) => [cx - uy * o + dx * q, cy + ux * o + dy * q];
            const [ax, ay] = p(from);
            const [bx, by] = p(to);
            const edgeA = !isIn(...p(from - 2.4));
            const edgeB = !isIn(...p(to + 2.4));
            const ww = w * (0.75 + rand() * 0.5);
            const stretch = L * r * (rand() * 1.6 - 0.8);
            if (edgeA && !edgeB) out += needle(ax, ay, bx + dx * stretch, by + dy * stretch, ww, 0.25);
            else if (edgeB && !edgeA) out += needle(bx, by, ax - dx * stretch, ay - dy * stretch, ww, 0.25);
            else out += needle(ax, ay, bx, by, ww * 0.8, ww * 0.5);
          }
          from = null;
        }
      }
    }
    if (out) this.out.push(`<path d="${out}" fill="${this.tone(c)}"/>`);
    return this;
  }

  // Many overlapping blobs as one mass with a single outer outline: clouds,
  // foam, smoke, treetops. blobs: [x, y, r]. Light comes from the upper left,
  // so the outline thickens and the shadow falls on the lower right.
  puffs(blobs, { c = PAPER, s = null, w = 5, sh = 0.32, seed = 1, curls = 0.5, bump = 0.05, line = INK, hatch = null } = {}) {
    const rand = rng(seed);
    const round = ([x, y, r], k = 0) => {
      const n = Math.max(14, Math.round(r / 2.2));
      const ph = rand() * 9;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const rr = r * (1 + bump * noise1((i / n) * 5, ph) * (i / n > 0.9 ? (1 - i / n) * 10 : 1)) + k;
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
      }
      return pts;
    };
    const shapes = blobs.map((b) => round(b));
    const grow = (pts, [x, y], k, ox, oy) => pts.map(([px, py]) => {
      const L = Math.hypot(px - x, py - y) || 1;
      return [px + ((px - x) / L) * k + ox, py + ((py - y) / L) * k + oy];
    });
    this.out.push(`<path d="${shapes.map((p, i) => encode(simplify(grow(p, blobs[i], w * 0.62, w * 0.2, w * 0.26), 0.35))).join("")}" fill="${this.tone(line)}"/>`);
    const body = shapes.map((p) => encode(simplify(p, 0.35))).join("");
    if (s) {
      this.out.push(`<path d="${body}" fill="${this.tone(s)}"/>`);
      const id = `k${this.id}${(this.n++).toString(36)}`;
      this.defs.push(`<clipPath id="${id}"><path d="${body}"/></clipPath>`);
      const lit = blobs.map(([x, y, r], i) => encode(simplify(grow(shapes[i], [x, y], -r * sh * 0.45, -r * sh * 0.55, -r * sh), 0.35))).join("");
      this.out.push(`<g clip-path="url(#${id})"><path d="${lit}" fill="${this.tone(c)}"/></g>`);
    } else this.out.push(`<path d="${body}" fill="${this.tone(c)}"/>`);
    // A few inner arcs where one puff overlaps the next.
    let arcs = "";
    let feather = "";
    blobs.forEach(([x, y, r], i) => {
      if (rand() > curls) return;
      const a0 = -2.7 + rand() * 0.9;
      const a1 = a0 + 0.9 + rand() * 1.1;
      const pts = [];
      let hidden = 0;
      for (let k = 0; k <= 14; k++) {
        const a = lerp(a0, a1, k / 14);
        const p = [x + Math.cos(a) * r, y + Math.sin(a) * r];
        if (blobs.some(([bx, by, br], j) => j !== i && Math.hypot(p[0] - bx, p[1] - by) < br - w * 0.6)) hidden++;
        else if (pts.length) break;
        else continue;
        pts.push(p);
      }
      if (hidden < 7 || r < w * 3.4) return;
      arcs += stroke({ pts }, { w: w * 0.78, seed: i + seed });
      if (hatch) {
        const m = pts.length;
        for (let k = 1; k < m - 1; k += 1) {
          const [hx, hy] = pts[k];
          const L = r * (0.14 + rand() * 0.2);
          feather += needle(hx, hy, hx + L * 0.55, hy + L, hatch, 0.2);
        }
      }
    });
    if (arcs || feather) this.out.push(`<path d="${arcs}${feather}" fill="${this.tone(line)}"/>`);
    return this;
  }

  // Focus lines: needles pointing at a centre from beyond the frame.
  focus(cx, cy, rx, ry, count, { seed = 1, w = 9, c = INK, vary = 0.35, reach = null } = {}) {
    const rand = rng(seed);
    const R = reach || Math.hypot(this.w, this.h);
    let out = "";
    let a = rand();
    for (let i = 0; i < count; i++) {
      a += (TAU / count) * (0.35 + rand() * 1.3);
      const k = 1 + (rand() - 0.25) * vary * 2;
      out += needle(cx + Math.cos(a) * R, cy + Math.sin(a) * R, cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, w * (0.35 + rand() * 1.1) * (R / 500), 0.2);
    }
    this.out.push(`<path d="${out}" fill="${this.tone(c)}"/>`);
    return this;
  }

  // Wedges of light fanning out of a point.
  rays(cx, cy, count, c, { seed = 1, r = null, duty = 0.5, turn = 0 } = {}) {
    const rand = rng(seed);
    const R = r || Math.hypot(this.w, this.h) * 1.2;
    let out = "";
    for (let i = 0; i < count; i++) {
      const a = turn + (i / count) * TAU + (rand() - 0.5) * 0.05;
      const h = (TAU / count) * duty * (0.4 + rand() * 0.22);
      out += encode([[cx, cy], [cx + Math.cos(a - h) * R, cy + Math.sin(a - h) * R], [cx + Math.cos(a + h) * R, cy + Math.sin(a + h) * R]]);
    }
    return this.raw(`<path d="${out}" fill="${this.tone(c)}"/>`);
  }

  // Drops of spray flung away from a point: round beads, smaller the further
  // they fly, never touching each other.
  spray(cx, cy, count, r0, r1, a0, a1, { size = 6, c = PAPER, w = 2.4, seed = 1 } = {}) {
    const rand = rng(seed);
    const placed = [];
    let ink = "";
    let body = "";
    for (let i = 0; i < count * 6 && placed.length < count; i++) {
      const a = lerp(a0, a1, rand()) * (Math.PI / 180);
      const far = rand() ** 0.8;
      const d = lerp(r0, r1, far);
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      const s = size * lerp(1.1, 0.3, far) * (0.7 + rand() * 0.6);
      if (placed.some(([px, py, ps]) => Math.hypot(px - x, py - y) < ps + s + w * 2.5)) continue;
      placed.push([x, y, s]);
      const long = 1 + rand() * 0.55;
      const bead = (k, ox, oy) => {
        const pts = [];
        for (let j = 0; j < 14; j++) {
          const t = (j / 14) * TAU;
          const px = Math.cos(t) * (s * long + k) - (Math.cos(t) < 0 ? s * 0.25 : 0);
          const py = Math.sin(t) * (s * (Math.cos(t) < 0 ? 0.86 : 1) + k);
          pts.push([x + ox + px * Math.cos(a) - py * Math.sin(a), y + oy + px * Math.sin(a) + py * Math.cos(a)]);
        }
        return encode(pts);
      };
      ink += bead(w * 0.7, w * 0.15, w * 0.25);
      body += bead(0, 0, 0);
    }
    return this.raw(`<path d="${ink}" fill="${INK}"/><path d="${body}" fill="${this.tone(c)}"/>`);
  }

  svg({ pad = "" } = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" preserveAspectRatio="xMidYMid slice"${pad}><defs>${this.defs.join("")}</defs>${this.out.join("")}</svg>`;
  }
}

function compact(d) {
  return d.replace(/-?\d*\.\d{2,}/g, (n) => String(Math.round(Number(n) * 10) / 10)).replace(/\s+/g, " ").trim();
}

export { lerp, clamp, noise1, TAU, needle, encode };
