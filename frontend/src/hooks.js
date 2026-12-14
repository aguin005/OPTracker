import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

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

// Flips to true the first time the element scrolls into view, for
// entrance animations. Without IntersectionObserver it starts out true.
export function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const element = ref.current;
    if (inView || !element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView]);

  return [ref, inView];
}

// Sets `--scroll` on the element to how far the page has scrolled past its
// top, in pixels, so CSS can move its layers at different speeds. Stops
// updating once it's out of view, and does nothing with reduced motion.
export function useParallax(ref) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (reduced || !element) return undefined;
    let frame = 0;

    function update() {
      frame = 0;
      const scrolled = Math.min(Math.max(window.scrollY, 0), element.offsetHeight);
      element.style.setProperty("--scroll", scrolled.toFixed(1));
    }
    function handleScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(frame);
      element.style.removeProperty("--scroll");
    };
  }, [ref, reduced]);
}

// Pointer handlers that tip a card toward the mouse, like picking a poster up
// off the board. Only real mice tilt it, fingers and pens leave it be, and so
// does reduced motion. The CSS reads --tilt-x and --tilt-y (see .tilt).
export function useTilt(maxDegrees = 7) {
  const reduced = useReducedMotion();

  function onPointerMove(event) {
    if (reduced || event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty("--tilt-x", `${(-y * maxDegrees).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(x * maxDegrees).toFixed(2)}deg`);
  }

  function onPointerLeave(event) {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  }

  return { onPointerMove, onPointerLeave };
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
