// Pen-and-ink drawing helpers, drawn loose and by hand. Each returns SVG markup or path data as a
// string, built from a seeded random generator so the same drawing comes out
// every time. artwork.js puts them together into the page's illustrations.

export const INK = "#111111";
export const PAPER = "#FAFAF7";

// A small, fast, seeded random number generator (0 to 1).
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Rounds to one decimal place, to keep the markup short.
export const f = (n) => (Math.round(n * 10) / 10).toString();

// ---------- The G-pen ----------
// A manga inker's line isn't a constant width: it goes on light, swells with
// pressure, and lifts off to a point. These helpers turn path data or point
// lists into filled outlines that do that, so every line reads as drawn.

// Points along a quadratic or cubic curve, or an ellipse arc (radians).
export function qPts([x0, y0], [x1, y1], [x2, y2], n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]);
  }
  return out;
}

export function cPts([x0, y0], [x1, y1], [x2, y2], [x3, y3], n = 18) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
      u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
    ]);
  }
  return out;
}

export function arcPts(cx, cy, rx, ry, a0, a1, n = 20) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
}

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const steps = (len, per = 3.5) => Math.max(4, Math.min(40, Math.round(len / per)));

// Reads simple path data (M L H V Q T C S Z, upper and lower case; an A is
// taken as a straight line to its end) into a list of point lists.
export function pathPts(d) {
  const tok = d.match(/[MLHVQTCSZAmlhvqtcsza]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [];
  const subs = [];
  let cur = null;
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cmd = "";
  let last = null;
  let i = 0;
  const num = () => Number(tok[i++]);
  const add = (pts) => {
    for (let j = 1; j < pts.length; j++) cur.push(pts[j]);
  };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    const C = cmd.toUpperCase();
    if (C === "Z") {
      if (cur && cur.length) cur.push([sx, sy]);
      x = sx;
      y = sy;
      cur = null;
      last = null;
      continue;
    }
    if (C === "M") {
      x = ox + num();
      y = oy + num();
      sx = x;
      sy = y;
      cur = [[x, y]];
      subs.push(cur);
      cmd = rel ? "l" : "L";
      last = null;
      continue;
    }
    if (!cur) {
      cur = [[x, y]];
      subs.push(cur);
    }
    const p0 = [x, y];
    if (C === "L" || C === "H" || C === "V" || C === "A") {
      if (C === "A") i += 5;
      const nx = C === "V" ? x : ox + num();
      const ny = C === "H" ? y : C === "V" ? oy + num() : oy + num();
      const p1 = [nx, ny];
      add(qPts(p0, [(x + nx) / 2, (y + ny) / 2], p1, Math.min(8, steps(dist(p0, p1), 7))));
      last = null;
      [x, y] = p1;
    } else if (C === "Q" || C === "T") {
      const c = C === "T" ? (last && last.q ? [2 * x - last.q[0], 2 * y - last.q[1]] : p0) : [ox + num(), oy + num()];
      const p1 = [ox + num(), oy + num()];
      add(qPts(p0, c, p1, steps(dist(p0, c) + dist(c, p1))));
      last = { q: c };
      [x, y] = p1;
    } else if (C === "C" || C === "S") {
      const c1 = C === "S" ? (last && last.c ? [2 * x - last.c[0], 2 * y - last.c[1]] : p0) : [ox + num(), oy + num()];
      const c2 = [ox + num(), oy + num()];
      const p1 = [ox + num(), oy + num()];
      add(cPts(p0, c1, c2, p1, steps(dist(p0, c1) + dist(c1, c2) + dist(c2, p1))));
      last = { c: c2 };
      [x, y] = p1;
    } else {
      i++;
    }
  }
  return subs.filter((s) => s.length > 1);
}

// The outline of one pen stroke along `pts`: `w` wide at full pressure,
// coming on over the first `taper[0]` of its length and lifting off over the
// last `taper[1]`, with a little uneven pressure along the way. A closed
// loop keeps most of its width all round instead of tapering.
export function nib(pts, w, { taper = [0.25, 0.4], min = 0.08, wave = 0.18, seed = 1 } = {}) {
  const n = pts.length;
  if (n < 2) return "";
  const closed = n > 3 && dist(pts[0], pts[n - 1]) < 0.01;
  const len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + dist(pts[i - 1], pts[i]));
  const L = len[n - 1] || 1;
  const r = rng(seed * 7919 + n);
  const ph = r() * 6.28;
  const fr = 1.5 + r() * 2;
  const ease = (t) => t * t * (3 - 2 * t);
  const left = [];
  const right = [];
  for (let i = 0; i < n; i++) {
    const t = len[i] / L;
    let k = 0.82;
    if (!closed) {
      const a = taper[0] > 0 ? Math.min(1, t / taper[0]) : 1;
      const b = taper[1] > 0 ? Math.min(1, (1 - t) / taper[1]) : 1;
      k = Math.max(min, ease(a) * ease(b));
    }
    k *= 1 + wave * Math.sin(ph + t * fr * 6.28);
    const p = pts[Math.max(0, i - 1)];
    const q = pts[Math.min(n - 1, i + 1)];
    let nx = -(q[1] - p[1]);
    let ny = q[0] - p[0];
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl;
    ny /= nl;
    const h = (w * k) / 2;
    left.push([pts[i][0] + nx * h, pts[i][1] + ny * h]);
    right.push([pts[i][0] - nx * h, pts[i][1] - ny * h]);
  }
  right.reverse();
  return outline(left.concat(right));
}

// Writes a closed outline compactly: the first point absolute, the rest as
// steps from the one before, all in tenths so rounding never adds up.
function outline(list) {
  const num = (t) => {
    const v = String(t / 10).replace(/^(-?)0\./, "$1.");
    return v;
  };
  let X = Math.round(list[0][0] * 10);
  let Y = Math.round(list[0][1] * 10);
  let out = `M${num(X)} ${num(Y)}l`;
  let first = true;
  for (let i = 1; i < list.length; i++) {
    const nx = Math.round(list[i][0] * 10);
    const ny = Math.round(list[i][1] * 10);
    if (nx === X && ny === Y) continue;
    const a = num(nx - X);
    const b = num(ny - Y);
    out += (first || a[0] === "-" ? "" : " ") + a + (b[0] === "-" ? "" : " ") + b;
    first = false;
    X = nx;
    Y = ny;
  }
  return out + "z";
}

// Path data inked with the G-pen: every subpath becomes one stroke.
export function penD(d, w = 1.6, opts = {}) {
  const subs = typeof d === "string" ? pathPts(d) : d;
  return subs.map((pts, i) => nib(pts, w, { ...opts, seed: (opts.seed || 1) + i })).join("");
}

// The same, as a filled <path>.
export function pen(d, w = 1.6, opts = {}) {
  const out = penD(d, w, opts);
  return out ? `<path d="${out}" fill="${opts.color || INK}"/>` : "";
}

// Shading flicked out from an edge: strokes start at points along `edge` at
// full pressure and lift off as they travel `len` toward (dx, dy), the way
// an inker shades away from a shadowed side. Returns path data to fill.
export function flicks(edge, dx, dy, len, gap, w, seed, { vary = 0.55, bend = 0 } = {}) {
  const r = rng(seed);
  const dl = Math.hypot(dx, dy) || 1;
  const ux = dx / dl;
  const uy = dy / dl;
  let d = "";
  let carry = 0;
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1];
    const b = edge[i];
    const seg = dist(a, b);
    let s = carry;
    while (s < seg) {
      const t = s / seg;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const l = len * (1 - vary * r());
      const bx = (r() - 0.5) * bend * l;
      const mid = [x + (ux * l) / 2 - uy * bx, y + (uy * l) / 2 + ux * bx];
      d += nib(qPts([x, y], mid, [x + ux * l, y + uy * l], 6), w * (0.75 + r() * 0.4), { taper: [0.04, 0.9], wave: 0.05, seed: i });
      s += gap * (0.75 + r() * 0.5);
    }
    carry = s - seg;
  }
  return d;
}

// Hatching across the shadowed side of a round form: the circle (cx, cy, r)
// lit from (lx, ly), shaded where it falls outside the lit disc. Each line is
// heaviest at the rim and lifts off toward the light; `core` adds a second
// set across the darkest edge.
export function orbShade(cx, cy, r, { lx = -0.55, ly = -0.8, lit = 0.78, angle = 35, step = 2.2, w = 0.75, core = 0, cut = -1, seed = 1 } = {}) {
  const pass = (lit0, ang, stp, ww, sd) => {
    const ll = Math.hypot(lx, ly) || 1;
    const Lx = lx / ll;
    const Ly = ly / ll;
    const rl = r * lit0;
    const off = r - rl;
    const dcx = (lx / ll) * off;
    const dcy = (ly / ll) * off;
    const a = (ang * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const vx = -uy;
    const vy = ux;
    const du = dcx * ux + dcy * uy;
    const dv = dcx * vx + dcy * vy;
    const rr = rng(sd);
    let d = "";
    for (let s = -r + stp * 0.6; s < r; s += stp * (0.85 + rr() * 0.3)) {
      const h = Math.sqrt(r * r - s * s);
      const segs = [];
      const q = rl * rl - (s - dv) * (s - dv);
      if (q <= 0) segs.push([-h, h, 0]);
      else {
        const g = Math.sqrt(q);
        const l0 = du - g;
        const l1 = du + g;
        if (l0 > -h) segs.push([-h, Math.min(l0, h), 1]);
        if (l1 < h) segs.push([Math.max(l1, -h), h, -1]);
      }
      // Only the part past `cut` (in radii, away from the light) is shaded.
      const ca = ux * Lx + uy * Ly;
      const cb = (vx * Lx + vy * Ly) * s + cut * r;
      for (let [t0, t1, dir] of segs) {
        if (Math.abs(ca) < 1e-6) {
          if (cb > 0) continue;
        } else if (ca > 0) t1 = Math.min(t1, -cb / ca);
        else t0 = Math.max(t0, -cb / ca);
        if (t1 - t0 < 0.8) continue;
        const P = (t) => [cx + vx * s + ux * t, cy + vy * s + uy * t];
        const pts = dir === -1 ? [P(t1), P((t0 + t1) / 2), P(t0)] : [P(t0), P((t0 + t1) / 2), P(t1)];
        d += nib(qPts(...pts, 5), ww, { taper: dir === 0 ? [0.3, 0.3] : [0.05, 0.85], wave: 0.05, seed: Math.round(s * 10) });
      }
    }
    return d;
  };
  let d = pass(lit, angle, step, w, seed);
  if (core) d += pass(Math.min(0.97, lit + core), angle - 70, step * 1.1, w * 0.85, seed + 1);
  return d;
}

// The stretches of a row at height y that fall inside any of the circles.
function spansAt(lobes, y) {
  const out = [];
  for (const [cx, cy, r] of lobes) {
    const q = r * r - (y - cy) * (y - cy);
    if (q > 0) out.push([cx - Math.sqrt(q), cx + Math.sqrt(q)]);
  }
  out.sort((p, q) => p[0] - q[0]);
  const merged = [];
  for (const sp of out) {
    const last = merged[merged.length - 1];
    if (last && sp[0] <= last[1]) last[1] = Math.max(last[1], sp[1]);
    else merged.push([...sp]);
  }
  return merged;
}

// A cumulus cloud drawn bump by bump, back to front: each bump is painted
// out in paper and given a line over its top where it sits in front of the
// bumps behind, with a few short strokes flicked up into the shadow it
// throws on them. The underside is shaded with level strokes that pack
// closer toward the base, and the outline of the whole cloud goes on last as
// one scalloped contour, heavy over the tops and fine underneath, each
// scallop lifting off into the cusp where two bumps meet. `lobes` are
// [cx, cy, r], listed back to front; `band` is how much of the cloud's
// height the underside shading covers.
export function cumulus(lobes, { w = 1.7, seed = 1, shade = true, band = 0.42, step = 2.1, hw = 0.7, under = 0.32, leafy = 0 } = {}) {
  // With `leafy`, every edge breaks into small scallops, for foliage.
  const bump = (a, r) => (leafy ? r + leafy * Math.abs(Math.sin((a * r) / (leafy * 1.6))) : r);
  const r0 = rng(seed);
  let out = "";
  const inside = (x, y, skip) => lobes.some(([cx, cy, r], j) => j !== skip && Math.hypot(x - cx, y - cy) < r - 0.4);
  lobes.forEach(([cx, cy, r], i) => {
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${PAPER}"/>`;
    if (i === 0) return;
    const tilt = (((i * 37) % 9) - 4) / 40;
    const arc = arcPts(cx, cy, r, r, Math.PI + 0.5 + tilt, Math.PI * 2 - 0.45 + tilt, steps(r * (leafy ? 6 : 2.4), 3)).map(([x, y]) => {
      const a = Math.atan2(y - cy, x - cx);
      const rb = bump(a, r) - (leafy ? leafy : 0);
      return [cx + Math.cos(a) * rb, cy + Math.sin(a) * rb];
    });
    let d = nib(arc, w * 0.62, { taper: [0.4, 0.4], seed: seed + i });
    if (shade && r > 6) {
      // The shadow this bump throws on the one behind: a few shorter lines
      // following its top, kept to where they land on a bump behind.
      for (let k = 1; k <= 3; k++) {
        const rr = r + k * step * 1.05;
        const span = 0.95 - k * 0.2;
        const a0 = Math.PI * 1.42 - span / 2 + tilt - k * 0.06;
        const pts = arcPts(cx, cy, rr, rr, a0, a0 + span, steps(rr * span, 2.5)).filter(([x, y]) => inside(x, y, i));
        if (pts.length > 3) d += nib(pts, hw * (1.1 - k * 0.15), { taper: [0.45, 0.45], seed: seed + i * 7 + k });
      }
    }
    out += `<path d="${d}" fill="${INK}"/>`;
  });
  let d = "";
  if (shade) {
    const top = Math.min(...lobes.map(([, cy, r]) => cy - r));
    const bot = Math.max(...lobes.map(([, cy, r]) => cy + r));
    const h = (bot - top) * band;
    for (let y = bot - 1; y > bot - h; ) {
      const t = (bot - y) / h;
      for (const [a, b] of spansAt(lobes, y)) {
        const inset = 1 + t * (b - a) * 0.12 * r0();
        let x = a + inset;
        const end = b - inset * 0.6;
        while (x < end - 2) {
          const len = Math.min(end - x, (b - a) * (0.35 + r0() * 0.7) * (1 - t * 0.5));
          if (r0() > t * 0.55) d += nib(qPts([x, y], [x + len / 2, y + (r0() - 0.5)], [x + len, y], 6), hw * (1.1 - t * 0.4), { taper: [0.25, 0.4], seed: Math.round(x + y) });
          x += len + 2 + r0() * 6;
        }
      }
      y -= step * (0.85 + t * 1.4) * (0.85 + r0() * 0.3);
    }
  }
  lobes.forEach(([cx, cy, r], i) => {
    const n = Math.max(24, Math.round(r * (leafy ? 6 : 2)));
    let run = [];
    let top = null;
    const flush = () => {
      if (run.length > 2) d += nib(run, top ? w * (0.75 + Math.min(0.45, r / 50)) : w * under, { taper: top ? [0.12, 0.16] : [0.3, 0.3], seed: seed + i * 3 + run.length });
      run = [];
    };
    for (let k = 0; k <= n; k++) {
      const a = Math.PI * 0.5 + (k / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * bump(a, r);
      const y = cy + Math.sin(a) * bump(a, r);
      const isTop = Math.sin(a) < 0.15;
      if (inside(x, y, i)) {
        flush();
        continue;
      }
      if (top !== null && isTop !== top) {
        const keep = run[run.length - 1];
        flush();
        if (keep) run.push(keep);
      }
      top = isTop;
      run.push([x, y]);
    }
    flush();
  });
  return out + `<path d="${d}" fill="${INK}"/>`;
}

// Open sea in pen: rows of tapered horizontal strokes, fine and packed at the
// horizon, longer, heavier and further apart toward you, with every so often
// a short stroke doubled under another for the dark side of a swell.
export function seaPen(x0, x1, yTop, yBot, seed, { w0 = 0.45, w1 = 1.7, g0 = 2.1, g1 = 9, l0 = 9, l1 = 46, skip = null, glint = 0.3 } = {}) {
  const r = rng(seed);
  // Broad patches where the light catches the water and strokes drop out.
  const ph = r() * 6.28;
  const lit = (x, y) => Math.sin(x * 0.011 + ph + Math.sin(y * 0.05) * 1.5) * Math.sin(x * 0.0043 - y * 0.03 + ph * 2) > 1 - glint * 1.6;
  let d = "";
  let y = yTop + g0;
  while (y < yBot + 2) {
    const t = Math.min(1, (y - yTop) / Math.max(1, yBot - yTop));
    const e = t * t;
    const ww = w0 + (w1 - w0) * e;
    const len = l0 + (l1 - l0) * e;
    let x = x0 - r() * len;
    while (x < x1) {
      const l = len * (0.45 + r() * 0.9);
      const sag = (r() - 0.35) * (0.6 + e * 2.4);
      if ((!skip || !skip(x + l / 2, y)) && !(lit(x + l / 2, y) && r() < 0.85)) {
        d += nib(qPts([x, y], [x + l / 2, y + sag], [x + l, y + (r() - 0.5) * 0.6], l < 10 ? 4 : 6), ww * (0.7 + r() * 0.5), { taper: [0.35, 0.45], wave: 0.1, seed: Math.round(x + y * 7) });
        if (r() < 0.22 + e * 0.2) {
          const l2 = l * (0.3 + r() * 0.35);
          const xo = x + l * (0.1 + r() * 0.4);
          const yo = y + 1 + e * 2.2;
          d += nib(qPts([xo, yo], [xo + l2 / 2, yo + sag * 0.6], [xo + l2, yo], 5), ww * 0.8, { taper: [0.4, 0.5], seed: Math.round(xo) });
        }
      }
      x += l + 3 + e * 8 + r() * (7 + e * 18) * (1.4 - t * 0.4);
    }
    y += (g0 + (g1 - g0) * e) * (0.8 + r() * 0.4);
  }
  return d;
}

// Hatching laid across a shape given as a list of points: parallel pen
// strokes at `angle` degrees and `step` apart, each cut to the shape's edges.
// `heavy` puts the pressure at the "start", the "end" or "mid" of each
// stroke; `keep(x, y)` can drop strokes (0 never, 1 always) to grade a tone;
// `cross` adds a second set at that many degrees to the first.
export function hatchPoly(poly, { angle = -35, step = 2.4, w = 0.7, seed = 1, heavy = "mid", keep = null, cross = 0 } = {}) {
  const pass = (ang, stp, sd) => {
    const r = rng(sd);
    const a = (ang * Math.PI) / 180;
    const U = [Math.cos(a), Math.sin(a)];
    const V = [-U[1], U[0]];
    const pu = poly.map(([x, y]) => [x * U[0] + y * U[1], x * V[0] + y * V[1]]);
    const vs = pu.map((q) => q[1]);
    const v0 = Math.min(...vs);
    const v1 = Math.max(...vs);
    const taper = heavy === "start" ? [0.04, 0.85] : heavy === "end" ? [0.85, 0.04] : [0.3, 0.35];
    let d = "";
    for (let v = v0 + stp * (0.3 + r() * 0.5); v < v1; v += stp * (0.8 + r() * 0.4)) {
      const xs = [];
      for (let i = 0; i < pu.length; i++) {
        const A = pu[i];
        const B = pu[(i + 1) % pu.length];
        if ((A[1] <= v && B[1] > v) || (B[1] <= v && A[1] > v)) xs.push(A[0] + ((v - A[1]) / (B[1] - A[1])) * (B[0] - A[0]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const u0 = xs[i] + 0.4;
        const u1 = xs[i + 1] - 0.4;
        if (u1 - u0 < 1) continue;
        const P = (u) => [u * U[0] + v * V[0], u * U[1] + v * V[1]];
        const m = P((u0 + u1) / 2);
        if (keep && r() > keep(m[0], m[1])) continue;
        d += nib(qPts(P(u0), [m[0] + (r() - 0.5) * 0.6, m[1] + (r() - 0.5) * 0.6], P(u1), u1 - u0 < 12 ? 4 : 6), w * (0.8 + r() * 0.4), { taper, wave: 0.08, seed: Math.round(v * 10) });
      }
    }
    return d;
  };
  return pass(angle, step, seed) + (cross ? pass(angle + cross, step * 1.15, seed + 1) : "");
}

// A closed ring in pen, for discs and rims.
export function ringD(cx, cy, rx, ry = rx, w = 1.6, seed = 1) {
  return nib(arcPts(cx, cy, rx, ry, 0, Math.PI * 2, Math.max(24, Math.round((rx + ry) * 1.2))), w, { seed });
}

// A dead tree or a bare branch, forking as it climbs: tapered limbs from
// (x, y) heading `angle` degrees (0 is straight up), `len` long and `w` wide
// at the base. Returns path data to fill.
export function branches(x, y, angle, len, w, seed, { depth = 5, spread = 34, shrink = 0.72, gnarl = 0.35 } = {}) {
  const r = rng(seed);
  let d = "";
  const grow = (x0, y0, a, l, ww, lv) => {
    const rad = (a * Math.PI) / 180;
    const bend = (r() - 0.5) * gnarl * l;
    const x1 = x0 + Math.sin(rad) * l;
    const y1 = y0 - Math.cos(rad) * l;
    const mx = (x0 + x1) / 2 + Math.cos(rad) * bend;
    const my = (y0 + y1) / 2 + Math.sin(rad) * bend;
    d += nib(qPts([x0, y0], [mx, my], [x1, y1], 8), ww, { taper: [0, lv <= 1 ? 0.9 : 0.55], min: 0.32, wave: 0.12, seed: Math.round(x0 * 3 + y0) });
    if (lv <= 1) return;
    const kids = lv > 3 ? 2 : 2 + (r() < 0.4 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const da = (k - (kids - 1) / 2) * spread * (0.7 + r() * 0.6) + (r() - 0.5) * 14;
      grow(x1, y1, a + da, l * shrink * (0.8 + r() * 0.35), ww * 0.62, lv - 1);
    }
  };
  grow(x, y, angle, len, w, depth);
  return d;
}

// A spiral curl, winding inward from radius r.
export function curl(cx, cy, r, a0, turns, dir = 1, steps = 28) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = a0 + dir * t * turns * Math.PI * 2;
    const rr = r * (1 - 0.82 * t);
    d += (i ? "L" : "M") + f(cx + Math.cos(a) * rr) + " " + f(cy + Math.sin(a) * rr);
  }
  return d;
}

// Focus lines: thin wedges closing in from far away toward an ellipse.
export function focusLines(cx, cy, rx, ry, count, seed, reach = 900, wMin = 0.003, wVar = 0.012) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.04;
    const k = 1 + r() * 0.35;
    const w = wMin + r() * wVar;
    const x0 = cx + Math.cos(a) * rx * k;
    const y0 = cy + Math.sin(a) * ry * k;
    d += `M${f(x0)} ${f(y0)}L${f(cx + Math.cos(a - w) * reach)} ${f(cy + Math.sin(a - w) * reach)}L${f(cx + Math.cos(a + w) * reach)} ${f(cy + Math.sin(a + w) * reach)}Z`;
  }
  return d;
}

// Speed lines: horizontal wedges thickening toward the right edge.
export function speedLines(x0, x1, y0, y1, count, seed) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const y = y0 + r() * (y1 - y0);
    const th = 0.6 + r() * 2.2;
    const start = x0 + r() * (x1 - x0) * 0.5;
    d += `M${f(start)} ${f(y)}L${f(x1)} ${f(y - th / 2)}L${f(x1)} ${f(y + th / 2)}Z`;
  }
  return d;
}

// A spiky burst balloon.
export function burst(cx, cy, rx, ry, spikes, seed, depth = 0.22) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 === 0 ? 1 + r() * 0.12 : 1 - depth - r() * 0.08;
    d += (i ? "L" : "M") + f(cx + Math.cos(a) * rx * k) + " " + f(cy + Math.sin(a) * ry * k);
  }
  return d + "Z";
}

// Pen hatching for shading, referenced as url(#id): parallel strokes at an
// angle, with a second set across them when `cross` is set. The spacing
// shifts a little from line to line, the way hand-ruled hatching does.
export function shade(id, { w = 0.8, step = 3, angle = -35, cross = false } = {}) {
  const h = step * 3;
  const line = `stroke="${INK}" stroke-width="${w}" fill="none"`;
  const rows = [step * 0.5, step * 1.62, step * 2.4];
  let d = rows.map((y) => `M-1 ${f(y)}H${f(h + 1)}`).join("");
  if (cross) d += rows.map((x) => `M${f(x)} -1V${f(h + 1)}`).join("");
  return `<pattern id="${id}" width="${f(h)}" height="${f(h)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path d="${d}" ${line}/></pattern>`;
}

// A sky ruled by hand: rows of horizontal pen strokes, long and close at the
// top, breaking into shorter and sparser dashes toward the bottom.
export function skyLines(x0, x1, y0, y1, seed, { step = 3.4, reach = 1 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let y = y0 + step / 2; y < y1; y += step * (0.8 + r() * 0.4)) {
    const t = Math.min(1, (y - y0) / ((y1 - y0) * reach));
    let x = x0 - r() * 30;
    while (x < x1) {
      const len = (1 - t) * 110 * (0.3 + r()) + 5 + r() * 12;
      if (r() > t * 0.85) d += `M${f(x)} ${f(y + (r() - 0.5) * 0.9)}l${f(len)} ${f((r() - 0.5) * 1.4)}`;
      x += len + 2 + t * t * 50 * r() + r() * 5;
    }
  }
  return d;
}

// A quick pen stroke from one point to another, bowed a little and run past
// both ends, the way a hand-drawn border goes.
export function roughLine(x0, y0, x1, y1, r, { over = [1, 6], bow = 0.015, wob = 0.5 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const o0 = over[0] + r() * (over[1] - over[0]);
  const o1 = over[0] + r() * (over[1] - over[0]);
  const j = () => (r() * 2 - 1) * wob;
  const sx = x0 - ux * o0 - uy * j();
  const sy = y0 - uy * o0 + ux * j();
  const ex = x1 + ux * o1 - uy * j();
  const ey = y1 + uy * o1 + ux * j();
  const b = (r() * 2 - 1) * len * bow;
  const cx = (sx + ex) / 2 - uy * b;
  const cy = (sy + ey) / 2 + ux * b;
  return `M${f(sx)} ${f(sy)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;
}

// An ink splatter: a lumpy blot with a few arms, droplets flung out around
// it (the far ones drawn out into teardrops along the way they flew), and a
// scatter of fine specks. Returns path data to fill.
export function splatter(cx, cy, R, seed) {
  const r = rng(seed);
  const n = 12 + Math.floor(r() * 5);
  const arms = new Set([Math.floor(r() * n), Math.floor(r() * n), Math.floor(r() * n)]);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.3;
    const k = arms.has(i) ? 1.25 + r() * 0.5 : 0.7 + r() * 0.35;
    pts.push([cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  let d = `M${f(start[0])} ${f(start[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  d += "Z";

  const drops = 6 + Math.floor(r() * 6);
  for (let i = 0; i < drops; i++) {
    const a = r() * Math.PI * 2;
    const far = 1.35 + r() * 1.7;
    const size = R * (0.08 + r() * 0.2) * (1.4 - far / 3.2);
    const x = cx + Math.cos(a) * R * far;
    const y = cy + Math.sin(a) * R * far;
    const stretch = far > 2 ? 1.6 + r() * 0.8 : 1;
    const rx = size * stretch;
    const deg = (a * 180) / Math.PI;
    const dx = Math.cos(a) * rx;
    const dy = Math.sin(a) * rx;
    d += `M${f(x - dx)} ${f(y - dy)}A${f(rx)} ${f(size)} ${f(deg)} 1 0 ${f(x + dx)} ${f(y + dy)}A${f(rx)} ${f(size)} ${f(deg)} 1 0 ${f(x - dx)} ${f(y - dy)}Z`;
  }

  const specks = 6 + Math.floor(r() * 7);
  for (let i = 0; i < specks; i++) {
    const a = r() * Math.PI * 2;
    const far = 1.6 + r() * 1.9;
    const rr = 0.35 + r() * 0.55;
    const x = cx + Math.cos(a) * R * far;
    const y = cy + Math.sin(a) * R * far;
    d += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0Z`;
  }
  return d;
}

// Little "m" shaped seagulls, as path data: each one a single stroke from
// wingtip to wingtip, so the pen leaves it heavy at the body.
export function gulls(list) {
  return list.map(([x, y, k]) => `M${f(x)} ${f(y)}q${f(4 * k)} ${f(-5 * k)} ${f(8 * k)} 0q${f(4 * k)} ${f(-5 * k)} ${f(8 * k)} 0`).join("");
}
