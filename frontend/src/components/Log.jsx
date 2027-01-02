import { memo, useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "../hooks";
import { DRAG_SLOP } from "../motion";
import Count from "./Count";
import EpisodeGrid from "./EpisodeGrid";

// An arc's episodes on the sea behind the flag (see lift.js), marked the same
// way as in Episodes. At the top of them, pulling further down takes hold of the
// flag again: `onGrab`, `onMove` and `onDrop` hear how high the finger is. The
// little Jolly Roger hops to the next episode, or slides there if it's `quick`.
export default memo(function Log({ arc, seen, upNext, shut, quick, onSet, onSetAll, onGrab, onMove, onDrop }) {
  const scroller = useRef(null);
  const cleared = seen.length >= arc.episodes;

  const stood = useRef(null);
  useLayoutEffect(() => {
    const marker = scroller.current.querySelector(".episode-place");
    const was = stood.current;
    stood.current = marker && { arc, x: marker.parentElement.offsetLeft, y: marker.parentElement.offsetTop };
    if (!marker || was?.arc !== arc || shut || prefersReducedMotion() || !marker.animate) return;
    const [x, y] = [was.x - stood.current.x, was.y - stood.current.y];
    if (!x && !y) return;
    const from = { transform: `translate(${x}px, ${y}px)` };
    if (quick) marker.animate([from, { transform: "none" }], { duration: 140, easing: "ease-out" });
    else {
      marker.animate([
        { ...from, easing: "cubic-bezier(0.3, 0, 0.7, 0.6)" },
        { transform: `translate(${x / 2}px, ${y / 2 - 17}px)`, easing: "cubic-bezier(0.3, 0.4, 0.6, 1)", offset: 0.5 },
        { transform: "none" },
      ], { duration: 300 });
      marker.previousElementSibling.animate([{ transform: "translateY(-15px)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    }
  }, [arc, upNext, shut, quick]);

  useEffect(() => {
    const element = scroller.current;
    let touch = null;
    function onStart({ touches }) {
      const [{ clientX, clientY }] = touches;
      if (touch?.on) onDrop(true);
      touch = touches.length === 1 && element.scrollTop <= 0 ? { x: clientX, y: clientY, on: false } : null;
    }
    // The browser can't be told later on, so a finger on its way down is held
    // from the start. One that's marking a run already is left alone.
    function onTouch(event) {
      if (!touch || event.defaultPrevented) return;
      const [{ clientX, clientY }] = event.touches;
      const [across, down] = [clientX - touch.x, clientY - touch.y];
      if (!touch.on) {
        if (down < 0 || Math.abs(across) > Math.abs(down)) {
          if (Math.hypot(across, down) > 4) touch = null;
          return;
        }
        if (down >= DRAG_SLOP) touch.on = onGrab(clientY);
      }
      if (event.cancelable) event.preventDefault();
      if (touch.on) onMove(clientY);
    }
    function onEnd({ type }) {
      if (touch?.on) onDrop(type === "touchcancel");
      touch = null;
    }
    element.addEventListener("touchstart", onStart, { passive: true });
    element.addEventListener("touchmove", onTouch, { passive: false });
    element.addEventListener("touchend", onEnd);
    element.addEventListener("touchcancel", onEnd);
    return () => {
      element.removeEventListener("touchstart", onStart);
      element.removeEventListener("touchmove", onTouch);
      element.removeEventListener("touchend", onEnd);
      element.removeEventListener("touchcancel", onEnd);
    };
  }, [onGrab, onMove, onDrop]);

  return (
    <div className="log" data-arc={arc.id} inert={shut}>
      <div className="log-title">
        <h2>{arc.name}</h2>
        <p>{cleared ? "Cleared" : <><Count value={seen.length} /> of {arc.episodes}</>}</p>
      </div>
      <div ref={scroller} className="log-scroll">
        <EpisodeGrid key={arc.id} arc={arc} seen={seen} upNext={upNext} onSet={onSet} />
        <div className="arc-tools">
          <button type="button" className="button" onClick={() => onSetAll(arc, !cleared)}>
            {cleared ? "Unmark" : "Mark"} all {arc.episodes}
          </button>
        </div>
      </div>
    </div>
  );
});
