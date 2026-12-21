import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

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

// Rolls a number toward `target` whenever it changes, like a tally being
// rewritten in the log. With reduced motion it just shows the target.
export function useCountUp(target, duration = 900) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    if (reduced || current.current === target) return;
    const from = current.current;
    const startedAt = performance.now();
    let frame;

    function tick(now) {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - t) ** 3;
      current.current = Math.round(from + (target - from) * eased);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduced]);

  return reduced ? target : shown;
}

// The element's size in whole pixels, kept up to date as it changes. Measured
// before the first paint, so shapes drawn from it never flash in at the
// wrong size. Starts out as { w: 0, h: 0 }.
export function useElementSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    function measure() {
      const w = Math.round(element.offsetWidth);
      const h = Math.round(element.offsetHeight);
      setSize((old) => (old.w === w && old.h === h ? old : { w, h }));
    }
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}

// Which arc is open, kept in the address as #wano. That gives every arc its
// own link, and lets the phone's back button or gesture close it.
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

export function useHash() {
  const hash = useSyncExternalStore(subscribeToAddress, readHash, () => "");

  const open = useCallback((next) => {
    // Moving from one arc to the next replaces the entry, so going back
    // always lands on the page and never retraces every arc.
    if (readHash()) window.history.replaceState(window.history.state, "", `#${next}`);
    else window.history.pushState({ opened: true }, "", `#${next}`);
    addressListeners.forEach((listener) => listener());
  }, []);

  const close = useCallback(() => {
    if (window.history.state?.opened) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    addressListeners.forEach((listener) => listener());
  }, []);

  return [hash, open, close];
}

// How long a finger has to rest before dragging paints, and how far it can
// wander before that counts as a scroll instead.
const HOLD_MS = 350;
const MOVE_SLOP = 10;

// Every way of switching numbered buttons on and off, for the episode tiles
// and the omnibus spines alike. Each button carries its number in `data-n`.
//  - mouse or pen: press and drag across a run to paint it
//  - finger: tap to toggle, swipe to scroll the page as usual, or press and
//    hold for a moment and then drag to paint a run
//  - keyboard: Enter or Space toggles the focused button
// `onSet(n, value, element)` switches one of them. Spread `handlers` on the
// container, and `onKeyClick` on every button.
export function usePaint(isOn, onSet) {
  const ref = useRef(null);
  const gesture = useRef(null);
  const [painting, setPainting] = useState(false);

  // Once a held finger starts painting, keep the page from scrolling under it.
  useEffect(() => {
    const element = ref.current;
    function holdPage(event) {
      if (gesture.current?.painting) event.preventDefault();
    }
    element.addEventListener("touchmove", holdPage, { passive: false });
    return () => element.removeEventListener("touchmove", holdPage);
  }, []);

  function tileFrom(target) {
    const tile = target?.closest?.("[data-n]");
    return tile && ref.current?.contains(tile) ? tile : null;
  }

  function startPainting(g) {
    g.painting = true;
    g.last = g.n;
    setPainting(true);
    onSet(g.n, g.value, g.tile);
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
    const tile = tileFrom(document.elementFromPoint(event.clientX, event.clientY));
    if (!tile) return;
    const n = Number(tile.dataset.n);
    if (n === g.last) return;
    g.last = n;
    if (isOn(n) !== g.value) onSet(n, g.value, tile);
  }

  function onPointerEnd(event) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    clearTimeout(g.timer);
    gesture.current = null;
    setPainting(false);
    // A quick tap with a finger toggles the button it landed on. A cancel
    // means the browser took the touch over to scroll, so nothing changes.
    if (event.type === "pointerup" && !g.painting) onSet(g.n, g.value, g.tile);
  }

  // Pointers are handled above. A click with no pointer behind it (detail 0)
  // comes from the keyboard.
  function onKeyClick(event) {
    const n = Number(event.currentTarget.dataset.n);
    if (event.detail === 0) onSet(n, !isOn(n), event.currentTarget);
  }

  const handlers = {
    onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd,
    onContextMenu: (event) => event.preventDefault(),
  };
  return { ref, painting, handlers, onKeyClick };
}

// A button jumping under the finger when it's marked.
export function pop(element) {
  if (prefersReducedMotion()) return;
  element?.animate?.([{ scale: 0.8 }, { scale: 1.16, offset: 0.45 }, { scale: 1 }], { duration: 240, easing: "ease-out" });
}

// True while the screen matches a CSS media query.
export function useMediaQuery(query) {
  const subscribe = useCallback((callback) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", callback);
    return () => list.removeEventListener("change", callback);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

// True after scrolling down the page, false again on the way back up, so the
// menu ribbon can get out of the way of whatever you're reading.
export function useScrollingDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    function handleScroll() {
      const y = Math.max(0, window.scrollY);
      if (Math.abs(y - last) < 12) return;
      setDown(y > last && y > 160);
      last = y;
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return down;
}
