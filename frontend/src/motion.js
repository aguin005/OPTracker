import { prefersReducedMotion } from "./hooks";

// What everything that follows a finger has in common.
export const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const between = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
export const smooth = (t) => t * t * (3 - 2 * t);

// How far a finger moves before it's dragging something.
export const DRAG_SLOP = 7;

// Moves a number to `to` like something on a spring, starting with the speed the
// finger had. `step` hears every frame, and `end` the last one. It can be caught
// on the way with `stop`. With reduced motion it's simply there.
export function spring({ from, to, speed = 0, stiffness = 170, damping = 23, rest = 0.3, step, end }) {
  let [x, v, last, frame] = [from, speed, performance.now(), 0];
  const run = { to, speed, done: false, stop: () => ((run.done = true), cancelAnimationFrame(frame)) };
  function land() {
    run.done = true;
    step(to);
    end?.();
  }
  function tick(now) {
    const time = clamp((now - last) / 1000, 0.001, 0.064);
    last = now;
    for (let left = time; left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      v += (-stiffness * (x - to) - damping * v) * dt;
      x += v * dt;
    }
    run.speed = v;
    if (Math.abs(x - to) < rest && Math.abs(v) < rest * 12) return land();
    frame = requestAnimationFrame(tick);
    step(x);
  }
  if (prefersReducedMotion()) land();
  else frame = requestAnimationFrame(tick);
  return run;
}

// How fast a finger is going, in pixels a second, from its last few moves. One
// that has stopped before it lets go isn't going anywhere.
export function speedometer() {
  const points = [];
  return {
    add(x) {
      points.push([x, performance.now()]);
      if (points.length > 6) points.shift();
    },
    speed() {
      const now = performance.now();
      const recent = points.filter(([, at]) => now - at < 90);
      if (recent.length < 2) return 0;
      const [[a, start], [b, stop]] = [recent[0], recent.at(-1)];
      return stop > start ? ((b - a) / (stop - start)) * 1000 : 0;
    },
  };
}

// One thing at a time: whatever has hold of the first screen keeps it until it
// lets go, and a second finger on something else does nothing.
export function createHands() {
  let holder = null;
  return {
    take: (who) => (holder ??= who) === who,
    free: (who) => {
      if (holder === who) holder = null;
    },
    get full() {
      return holder !== null;
    },
  };
}
