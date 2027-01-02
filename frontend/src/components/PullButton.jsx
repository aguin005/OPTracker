import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion, useHeldPage } from "../hooks";
import { DRAG_SLOP, between, clamp, smooth } from "../motion";

const HOLD_MS = 240; // a finger that rests this long gets to see the drop too
const DEAD = 12; // pulled less than this far, it's still one episode
const STEP = 27; // and every bit this long is one more
const DROP = 25; // half the width of the drop
const EDGE = 16; // this close to the end of the button, the count runs on
const OFF = 74; // this far above or below the button lets go of it
const NUDGE_MS = 1900;

// Rests on whole numbers and hurries between them.
function notched(v) {
  const [whole, rest] = [Math.floor(v), v % 1];
  return whole + (rest < 0.5 ? 4 * rest ** 3 : 1 - (2 - 2 * rest) ** 3 / 2);
}

// The red button. A tap marks your next episode. Pull along it, either way, and
// a drop of yellow grows under your finger: its length is how many you've seen.
// Nothing is marked until you let go, and letting go well above or below the
// button marks nothing at all.
//
// `onPull` hears how many it is, with everything between two whole numbers, and
// null when it's called off. `onMark` hears how many it became, out of `most`.
// `nudge` is true when the drop has to show itself (see hints.js), and `off` when
// something else has come up, which ends a pull as well. For `hands`, see
// motion.js.
export default function PullButton({ most, nudge, off, hands, onPull, onMark }) {
  const button = useRef(null);
  const gesture = useRef(null);
  const pulled = useRef(false); // the last press was a pull, so its click isn't a tap
  const timers = useRef([]);
  const [{ phase, n }, setState] = useState({ phase: "", n: 1 });
  useHeldPage(button, () => gesture.current?.on);

  // The frames in between run long after the render they started in.
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { most, onPull, onMark };
  });

  const later = (act, ms) => timers.current.push(setTimeout(act, ms));
  function hush() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function drawDrop(x0, x, width) {
    const end = width - 5 - 2 * DROP;
    button.current.style.setProperty("--l", `${clamp(Math.min(x0, x) - DROP, 5, end)}px`);
    button.current.style.setProperty("--r", `${clamp(width - Math.max(x0, x) - DROP, 5, end)}px`);
  }

  function begin() {
    const g = gesture.current;
    if (!g || g.on) return;
    clearTimeout(g.rest);
    if (!hands.take("pull")) return void stop();
    g.on = true;
    try {
      button.current.setPointerCapture(g.id);
    } catch {
      // The finger is gone already, and its end is on the way.
    }
    follow();
  }

  // One frame of the pull. It runs while the drop is out, since at the ends of
  // the button the count goes on with the finger still.
  function follow() {
    const g = gesture.current;
    if (!g?.on) return;
    const now = performance.now();
    const time = Math.min(0.05, (now - g.at) / 1000);
    g.at = now;
    const far = Math.max(0, Math.abs(g.x - g.x0) - DEAD);
    const ahead = g.x > g.x0 ? g.width - g.x : g.x;
    if (ahead < EDGE && far > 40) {
      g.held += time;
      g.extra += time * Math.min(14, 3 + g.held * 5);
    } else if (g.extra) {
      // Back from the end every step is worth more, so that where you started is
      // always one episode again.
      g.step = Math.max(1, g.far / (g.v - 1));
      g.extra = g.held = 0;
    }
    g.far = far;
    g.v = clamp(1 + far / g.step + g.extra, 1, latest.current.most);
    const off = Math.max(-g.y, g.y - g.height) > OFF;
    if (off) {
      if (!g.off) call("off");
    } else {
      drawDrop(g.x0, g.x, g.width);
      const count = Math.round(g.v);
      if (g.off !== false || count !== g.n) setState({ phase: "on", n: count });
      g.n = count;
      latest.current.onPull(prefersReducedMotion() ? count : notched(g.v));
    }
    g.off = off;
    g.frame = requestAnimationFrame(follow);
  }

  // Let go of without marking anything.
  function call(phase) {
    setState((old) => ({ ...old, phase }));
    latest.current.onPull(null);
  }

  function stop() {
    const g = gesture.current;
    clearTimeout(g?.rest);
    cancelAnimationFrame(g?.frame);
    hands.free("pull");
    gesture.current = null;
    return g;
  }

  function callOff() {
    const g = stop();
    if (!g?.on) return;
    pulled.current = true;
    if (!g.off) call("off");
    later(() => setState({ phase: "", n: 1 }), 200);
  }

  function onPointerDown(event) {
    if (event.button !== 0 || gesture.current || hands.full) return;
    hush();
    pulled.current = false;
    setState({ phase: "", n: 1 });
    const { left, top, width, height } = button.current.getBoundingClientRect();
    const x = event.clientX - left;
    gesture.current = { id: event.pointerId, left, top, width, height, x0: x, x, y: event.clientY - top, at: performance.now(), step: STEP, far: 0, extra: 0, held: 0, v: 1, n: 1 };
    gesture.current.rest = setTimeout(begin, HOLD_MS);
  }

  function onPointerMove(event) {
    const g = gesture.current;
    if (g?.id !== event.pointerId) return;
    // A mouse button let go somewhere else: nothing's held any more.
    if (event.pointerType === "mouse" && !event.buttons) return callOff();
    g.x = event.clientX - g.left;
    g.y = event.clientY - g.top;
    if (!g.on && Math.abs(g.x - g.x0) > DRAG_SLOP) begin();
  }

  function onPointerUp(event) {
    const g = gesture.current;
    if (g?.id !== event.pointerId) return;
    if (!g.on) return void stop();
    if (g.off) return callOff();
    stop();
    pulled.current = true;
    later(() => (pulled.current = false), 500);
    if (prefersReducedMotion()) setState({ phase: "", n: 1 });
    else {
      // The drop fills the button, and runs out of it the way it was pulled.
      button.current.dataset.way = g.x < g.x0 ? "left" : "right";
      setState({ phase: "full", n: g.n });
      later(() => setState({ phase: "out", n: g.n }), 200);
      later(() => setState({ phase: "", n: 1 }), 520);
    }
    latest.current.onMark(g.n);
  }

  function onPointerCancel(event) {
    if (gesture.current?.id === event.pointerId) callOff();
  }

  // A call, a turned phone or another app in front ends it without marking.
  const callOffLatest = useEffectEvent(callOff);
  const tidy = useEffectEvent(() => {
    stop();
    hush();
  });
  useEffect(() => {
    const end = () => callOffLatest();
    window.addEventListener("resize", end);
    document.addEventListener("visibilitychange", end);
    return () => {
      window.removeEventListener("resize", end);
      document.removeEventListener("visibilitychange", end);
      tidy();
    };
  }, []);
  useEffect(() => {
    if (off) callOffLatest();
  }, [off]);

  useEffect(() => {
    if (!nudge || prefersReducedMotion()) return undefined;
    const { width } = button.current.getBoundingClientRect();
    const start = performance.now();
    let frame;
    function show(now) {
      if (gesture.current) return;
      const t = between(now - start, 0, NUDGE_MS);
      const out = smooth(between(t, 0.12, 0.45)) - smooth(between(t, 0.62, 0.9));
      drawDrop(38, 38 + out * 88, width);
      setState({ phase: t < 0.94 ? "on" : t < 1 ? "off" : "", n: 1 });
      if (t < 1) frame = requestAnimationFrame(show);
    }
    frame = requestAnimationFrame(show);
    return () => {
      cancelAnimationFrame(frame);
      if (!gesture.current) setState({ phase: "", n: 1 });
    };
  }, [nudge]);

  const words = n === 1 ? "Mark watched" : `Mark ${n} watched`;
  return (
    <button
      ref={button}
      type="button"
      className={`button button-red pull ${phase && `pull-${phase}`}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onContextMenu={(event) => event.preventDefault()}
      // A click from the keyboard has no pointer behind it (detail 0).
      onClick={(event) => (!pulled.current || event.detail === 0) && onMark(1)}
    >
      <span>{phase === "on" || phase === "full" ? words : "Mark watched"}</span>
      {phase && <span className="pull-drop" aria-hidden="true" />}
      {phase && <span className="pull-inside" aria-hidden="true">{words}</span>}
    </button>
  );
}
