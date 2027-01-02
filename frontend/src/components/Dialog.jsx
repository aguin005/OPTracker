import { useContext, useEffect, useLayoutEffect, useRef } from "react";
import { Leaving, prefersReducedMotion, pressedAt } from "../hooks";

// Small, see-through, and over the button it came from.
function shrunk(dialog, from) {
  const { left, top, width, height } = dialog.getBoundingClientRect();
  const [x, y] = from ? [from.x - left - width / 2, from.y - top - height / 2] : [0, 0];
  return { transform: `translate(${x}px, ${y}px) scale(${from ? 0.3 : 0.9})`, opacity: 0 };
}

function middleOf(element) {
  if (!element || element === document.body) return null;
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

// A real <dialog>, so the browser keeps the keyboard inside it, closes it on
// Escape, and lets one open on top of another. Clicking outside closes it too,
// and so does going back, since the page it was opened on is gone.
// Focus starts on whatever has `data-start`, or on the first control.
// A `sheet` grows out of the button that opened it, and shrinks back into it.
export default function Dialog({ className = "", labelledBy, onClose, children }) {
  const ref = useRef(null);
  const pressedOutside = useRef(false);
  const leaving = useContext(Leaving);
  const origin = useRef(null);
  const moves = className === "sheet";

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    origin.current = pressedAt() ?? middleOf(opener);
    dialog.showModal();
    if (moves && !prefersReducedMotion()) {
      const small = shrunk(dialog, origin.current);
      dialog.animate?.([small, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], { duration: 360, easing: "cubic-bezier(0.2, 1.15, 0.35, 1)" });
    }
    dialog.querySelector("[data-start]")?.focus();
    const close = () => dialog.close();
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("popstate", close);
      dialog.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, [moves]);

  // On its way out it can't be pressed again. If it was still growing, it turns
  // round from where it is.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.inert = leaving;
    if (leaving && dialog.contains(document.activeElement)) document.activeElement.blur();
    if (!leaving || !moves || !dialog.open) return;
    const { transform, opacity } = getComputedStyle(dialog);
    dialog.getAnimations?.().forEach((animation) => animation.cancel());
    dialog.animate?.([{ transform, opacity }, shrunk(dialog, origin.current)], { duration: 200, easing: "cubic-bezier(0.4, 0, 0.8, 0.6)", fill: "forwards" });
  }, [leaving, moves]);

  // The dialog's own edges and gaps count as inside. So does a press that
  // starts inside and ends outside, like selecting a number by dragging.
  function isOutside({ target, clientX, clientY }) {
    const { left, right, top, bottom } = ref.current.getBoundingClientRect();
    return target === ref.current && (clientX < left || clientX > right || clientY < top || clientY > bottom);
  }

  return (
    <dialog
      ref={ref}
      className={`${className} ${leaving ? "dialog-leaving" : ""}`}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (event.target === ref.current && !ref.current.open) onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
