import { useEffect, useRef, useState } from "react";
import { Icon } from "../art/marks";
import { prefersReducedMotion, useHeldPage } from "../hooks";
import Glass from "./Glass";

const DRAG_SLOP = 8; // how far a finger moves before it's dragging the drop

// The views, on a bar of liquid glass. A drop of yellow glass marks the one
// you're on. It flows to the tab you tap, front edge first, and you can also
// drag it there. Every tab is equally wide, so the drop's place is only a
// number: 0 is over the first tab, 1.5 is halfway between the second and third.
export default function Tabs({ views, view, onOpen }) {
  const bar = useRef(null);
  const drop = useRef(null);
  const drag = useRef(null);
  const [held, setHeld] = useState(null); // the drop's place while it's dragged
  useHeldPage(bar, () => drag.current?.moved);
  const index = views.findIndex(({ id }) => id === view);
  const [last, setLast] = useState({ index, going: "right" });
  if (last.index !== index) setLast({ index, going: index > last.index ? "right" : "left" });

  // The drop swells as it lets go of one tab and settles on the next.
  const settled = useRef(index);
  useEffect(() => {
    if (settled.current === index) return;
    settled.current = index;
    if (!prefersReducedMotion()) drop.current.animate?.([{ scale: 1 }, { scale: "1.04 1.2", offset: 0.35 }, { scale: 1 }], { duration: 460, easing: "ease-out" });
  }, [index]);

  // On a computer there's no Home tab, so what counts is the tabs on screen.
  function placeAt(x) {
    const tabs = [...bar.current.querySelectorAll(":scope > .tab")].filter((tab) => tab.offsetWidth);
    const { left, width } = bar.current.getBoundingClientRect();
    const place = ((x - left) / width) * tabs.length - 0.5;
    return views.length - tabs.length + Math.min(tabs.length - 1, Math.max(0, place));
  }

  function onPointerDown(event) {
    drag.current = event.button === 0 ? { id: event.pointerId, x: event.clientX, moved: false } : null;
  }

  function onPointerMove(event) {
    const g = drag.current;
    if (g?.id !== event.pointerId || g.done) return;
    // A mouse button let go somewhere else on the page: nothing's held any more.
    if (event.pointerType === "mouse" && !event.buttons) {
      drag.current = null;
      setHeld(null);
      return;
    }
    if (!g.moved && Math.abs(event.clientX - g.x) < DRAG_SLOP) return;
    if (!g.moved) bar.current.setPointerCapture(event.pointerId);
    g.moved = true;
    setHeld(placeAt(event.clientX));
  }

  function onPointerEnd(event) {
    const g = drag.current;
    if (g?.id !== event.pointerId || g.done) return;
    g.done = true;
    setHeld(null);
    if (!g.moved || event.type !== "pointerup") return;
    const { id } = views[Math.round(placeAt(event.clientX))];
    if (id !== view) onOpen(id);
  }

  const label = ({ icon, name }) => <><Icon name={icon} /><span>{name}</span></>;
  return (
    <nav
      ref={bar}
      className={`tabs ${held === null ? "" : "tabs-held"}`}
      aria-label="Views"
      data-going={last.going}
      style={{ "--at": held ?? index }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <Glass />
      {views.map((tab) => (
        <button
          key={tab.icon}
          type="button"
          className={`tab tab-${tab.icon}`}
          aria-current={tab.id === view || (tab.id === "episodes" && !view) ? "page" : undefined}
          onClick={(event) => {
            // Letting go of the drop over a tab can count as a click on it too.
            // A click from the keyboard has no pointer behind it (detail 0).
            if (!drag.current?.moved || event.detail === 0) onOpen(tab.id);
          }}
        >
          {label(tab)}
        </button>
      ))}
      {/* The drop covers the tabs, with a second set of labels in black that
          only shows inside it. So each letter changes as the drop reaches it. */}
      <span ref={drop} className="tabs-drop" aria-hidden="true" />
      <span className="tabs-inside" aria-hidden="true">
        {views.map((tab) => <span key={tab.icon} className={`tab tab-${tab.icon}`}>{label(tab)}</span>)}
      </span>
    </nav>
  );
}
