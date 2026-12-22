import { useEffect, useState } from "react";
import { useReducedMotion } from "../hooks";

// A small repeatable random number generator, so the same seed always draws
// the same lightning.
function randomFrom(seed) {
  let state = seed * 2654435761;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One jagged bolt that thins toward its tip, with a fork or two.
function bolt(random, x, y, angle, length, width, forks = 2) {
  const steps = Math.max(3, Math.round(length / 46));
  const left = [];
  const right = [];
  const branches = [];
  let [px, py] = [x, y];
  for (let i = 0; i <= steps; i++) {
    const half = (width / 2) * (1 - i / steps);
    const [nx, ny] = [-Math.sin(angle), Math.cos(angle)];
    left.push([px + nx * half, py + ny * half]);
    right.unshift([px - nx * half, py - ny * half]);
    if (forks > 0 && i > 0 && i < steps && random() < 0.45) {
      const side = random() < 0.5 ? -1 : 1;
      branches.push(...bolt(random, px, py, angle + side * (0.5 + random() * 0.5), length * (0.25 + random() * 0.25), half * 1.5, forks - 1));
    }
    const wobble = angle + (random() - 0.5) * 1.5;
    const step = (length / steps) * (0.7 + random() * 0.6);
    px += Math.cos(wobble) * step;
    py += Math.sin(wobble) * step;
  }
  const outline = [...left, ...right].map(([bx, by]) => `${bx.toFixed(1)} ${by.toFixed(1)}`).join("L");
  return [`M${outline}Z`, ...branches];
}

// Conqueror's Haki: black lightning that flickers for a moment, for the times
// you've done something. `hold` leaves the last flash on screen.
export default function Bolts({ x, y, inner = 0, reach, width = 14, count = 7, flashes = 6, hold = false }) {
  const reduced = useReducedMotion();
  const [flash, setFlash] = useState(1);
  const over = reduced || flash >= flashes;

  useEffect(() => {
    if (over) return undefined;
    const timer = setTimeout(() => setFlash(flash + 1), 75);
    return () => clearTimeout(timer);
  }, [flash, over]);

  if (over && !hold) return null;
  const random = randomFrom(flash + count);
  const paths = Array.from({ length: count }, (_, i) => {
    const angle = ((i + random() * 0.7) / count) * Math.PI * 2;
    return bolt(random, x + Math.cos(angle) * inner, y + Math.sin(angle) * inner, angle, reach * (0.7 + random() * 0.5), width);
  }).flat();
  return <path className="bolts" d={paths.join("")} />;
}
