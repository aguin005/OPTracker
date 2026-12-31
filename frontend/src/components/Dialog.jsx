import { useEffect, useRef } from "react";

// A real <dialog>, so the browser keeps the keyboard inside it, closes it on
// Escape, and lets one open on top of another. Clicking outside closes it too,
// and so does going back, since the page it was opened on is gone.
// Focus starts on whatever has `data-start`, or on the first control.
export default function Dialog({ className = "", labelledBy, onClose, children }) {
  const ref = useRef(null);
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    dialog.querySelector("[data-start]")?.focus();
    const close = () => dialog.close();
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("popstate", close);
      dialog.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  // The dialog's own edges and gaps count as inside. So does a press that
  // starts inside and ends outside, like selecting a number by dragging.
  function isOutside({ target, clientX, clientY }) {
    const { left, right, top, bottom } = ref.current.getBoundingClientRect();
    return target === ref.current && (clientX < left || clientX > right || clientY < top || clientY > bottom);
  }

  return (
    <dialog
      ref={ref}
      className={className}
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
