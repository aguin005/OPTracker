import { createContext, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.(REDUCED_MOTION).matches);
}

function subscribeToMotionPreference(callback) {
  const query = window.matchMedia?.(REDUCED_MOTION);
  query?.addEventListener("change", callback);
  return () => query?.removeEventListener("change", callback);
}

// True when the person has asked their device for less motion. Every
// animation in the app either checks this or is switched off in CSS.
export function useReducedMotion() {
  return useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => false);
}

// Moves a number to `target` whenever it changes, starting from `from` the
// first time. With reduced motion, or a duration of 0, it's simply there.
export function useGlide(target, { from = target, duration = 900 } = {}) {
  const jump = useReducedMotion() || duration === 0;
  const [shown, setShown] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    if (jump) current.current = target;
    const start = current.current;
    const startedAt = performance.now();
    let frame;

    function tick(now) {
      const t = start === target ? 1 : Math.min(1, Math.max(0, (now - startedAt) / duration));
      const eased = 1 - (1 - t) ** 3;
      current.current = t < 1 ? start + (target - start) * eased : target;
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, jump]);

  return jump ? target : shown;
}

// True for anything on its way out (see Linger.jsx).
export const Leaving = createContext(false);

// Where the screen was last touched or clicked, so that whatever opens can come
// from there. Safari doesn't focus a button that's tapped, so the focus alone
// doesn't tell. With a keyboard, or a while later, there's no such place.
let lastPress = null;
if (typeof window !== "undefined") {
  const remember = ({ clientX: x, clientY: y, timeStamp }) => (lastPress = { x, y, timeStamp });
  window.addEventListener("pointerup", remember, true);
  window.addEventListener("keydown", () => (lastPress = null), true);
}
export const pressedAt = () => (lastPress && performance.now() - lastPress.timeStamp < 700 ? lastPress : null);

// Which view is open, kept in the address: #books, #flag, #episodes, or an
// arc like #wano. That gives every arc its own link, and lets the phone's back
// button or gesture return to the first screen.
const addressListeners = new Set();
function subscribeToAddress(callback) {
  addressListeners.add(callback);
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  return () => {
    addressListeners.delete(callback);
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
  };
}
const readHash = () => window.location.hash.slice(1);
let goingBack = false; // on the way home, which takes the browser a moment

function goTo(next) {
  if (next === readHash()) return;
  const { history, location } = window;
  if (!next) {
    // Home. If that's where this visit came from, it's one step back.
    if (history.state?.opened) {
      // A second tap on the way would go one step further, out of the app.
      if (goingBack) return;
      goingBack = true;
      window.addEventListener("popstate", () => (goingBack = false), { once: true });
      history.back();
      return;
    }
    history.replaceState(null, "", location.pathname + location.search);
  } else if (readHash()) {
    // Moving between views replaces the entry, so going back always lands on
    // the first screen and never retraces every tab.
    history.replaceState(history.state, "", `#${next}`);
  } else {
    history.pushState({ opened: true }, "", `#${next}`);
  }
  addressListeners.forEach((listener) => listener());
}

export function useAddress() {
  return [useSyncExternalStore(subscribeToAddress, readHash, () => ""), goTo];
}

// While a finger moves something of ours, the browser keeps out of it. It would
// scroll along otherwise, even where nothing scrolls, and when a fast drag lets
// go that runs on unseen and swallows the next tap.
export function useHeldPage(ref, isHeld) {
  const held = useEffectEvent(isHeld);
  useEffect(() => {
    const element = ref.current;
    function holdPage(event) {
      if (event.cancelable && held()) event.preventDefault();
    }
    element.addEventListener("touchmove", holdPage, { passive: false });
    return () => element.removeEventListener("touchmove", holdPage);
  }, [ref]);
}

// How long a finger has to rest before dragging paints, and how far it can
// wander before that counts as a scroll instead.
const HOLD_MS = 350;
const MOVE_SLOP = 10;

// A quick drag is only heard from now and then. Looking this often along the
// way, in pixels, is enough to find every button it passed over.
const PAINT_STEP = 10;

// Every way of switching numbered buttons on and off, for the episode tiles
// and the omnibus books alike. Each button carries its number in `data-n`.
//  - mouse or pen: press and drag across a run to paint it
//  - finger: tap to toggle, swipe to scroll the page as usual, or press and
//    hold for a moment and then drag to paint a run
//  - keyboard: Enter or Space toggles the focused button
// `onSet(numbers, value, elements)` switches them: usually one at a time, or a
// few at once in a quick drag. Spread `handlers` on the container, and
// `onKeyClick` on every button.
export function usePaint(isOn, onSet) {
  const ref = useRef(null);
  const gesture = useRef(null);

  useHeldPage(ref, () => gesture.current?.painting);

  function tileFrom(target) {
    const tile = target?.closest?.("[data-n]");
    return tile && ref.current?.contains(tile) ? tile : null;
  }

  function startPainting(g) {
    g.painting = true;
    g.painted = new Set([g.n]);
    onSet([g.n], g.value, [g.tile]);
  }

  function onPointerDown(event) {
    const tile = tileFrom(event.target);
    if (!tile || (event.pointerType === "mouse" && event.button !== 0)) return;
    const n = Number(tile.dataset.n);
    const g = { id: event.pointerId, n, tile, x: event.clientX, y: event.clientY, value: !isOn(n), painting: false };
    clearTimeout(gesture.current?.timer);
    gesture.current = g;

    if (event.pointerType === "touch") {
      // This might be the start of a scroll, so wait to see if the finger stays put.
      g.timer = setTimeout(() => {
        if (gesture.current === g) startPainting(g);
      }, HOLD_MS);
    } else {
      event.preventDefault();
      tile.focus({ preventScroll: true, focusVisible: false });
      // Keep getting events even if the pointer leaves the container mid-drag.
      ref.current.setPointerCapture?.(event.pointerId);
      startPainting(g);
    }
  }

  function onPointerMove(event) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    if (!g.painting) {
      if (Math.hypot(event.clientX - g.x, event.clientY - g.y) > MOVE_SLOP) {
        clearTimeout(g.timer);
        gesture.current = null;
      }
      return;
    }
    const [across, down] = [event.clientX - g.x, event.clientY - g.y];
    const steps = Math.ceil(Math.hypot(across, down) / PAINT_STEP);
    const tiles = [];
    for (let i = 1; i <= steps; i += 1) {
      const tile = tileFrom(document.elementFromPoint(g.x + (across * i) / steps, g.y + (down * i) / steps));
      const n = Number(tile?.dataset.n);
      if (!tile || g.painted.has(n)) continue;
      g.painted.add(n);
      if (isOn(n) !== g.value) tiles.push(tile);
    }
    [g.x, g.y] = [event.clientX, event.clientY];
    if (tiles.length) onSet(tiles.map((tile) => Number(tile.dataset.n)), g.value, tiles);
  }

  function onPointerEnd(event) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    clearTimeout(g.timer);
    gesture.current = null;
    // A quick tap with a finger toggles the button it landed on. A cancel
    // means the browser took the touch over to scroll, so nothing changes.
    if (event.type === "pointerup" && !g.painting) onSet([g.n], g.value, [g.tile]);
  }

  // Pointers are handled above. A click with no pointer behind it (detail 0)
  // comes from the keyboard.
  function onKeyClick(event) {
    const n = Number(event.currentTarget.dataset.n);
    if (event.detail === 0) onSet([n], !isOn(n), [event.currentTarget]);
  }

  const handlers = {
    onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd,
    onContextMenu: (event) => event.preventDefault(),
  };
  return { ref, handlers, onKeyClick };
}

// A button jumping under the finger when it's marked.
export function pop(element) {
  if (prefersReducedMotion()) return;
  element?.animate?.([{ scale: 0.8 }, { scale: 1.16, offset: 0.45 }, { scale: 1 }], { duration: 240, easing: "ease-out" });
}
