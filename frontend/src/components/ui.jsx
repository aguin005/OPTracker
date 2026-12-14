import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useInView } from "../hooks";

// Slides its content up into place the first time it scrolls into view.
export function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const [ref, shown] = useInView();
  return (
    <Tag
      ref={ref}
      data-shown={shown ? "true" : "false"}
      className={`reveal ${className}`}
      style={{ ...style, transitionDelay: shown && delay ? `${delay}ms` : undefined }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// A progress meter: an ink bar filling a strip of screentone. `light`
// draws it in paper for dark panels. Built from spans so it can sit inside a
// button.
export function ProgressBar({ value, label, light = false, className = "" }) {
  const percent = Math.max(0, Math.min(100, value * 100));
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={`meter ${light ? "meter-light" : ""} block ${className}`}
    >
      <span className="meter-fill block" style={{ width: `${percent}%` }} />
    </span>
  );
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// A page that slides up over everything else: a sheet from the bottom on
// phones, a framed page in the middle on bigger screens. The page behind stops
// scrolling, Tab stays inside, and the backdrop, the X, or Escape close it,
// handing focus back to whatever opened it.
export function Sheet({ label, onClose, className = "", style, children }) {
  const dialog = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement;
    const root = document.documentElement;
    const before = { root: root.style.overflow, body: document.body.style.overflow };
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    dialog.current?.focus({ preventScroll: true });

    function handleKey(event) {
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog.current) return;
      const items = [...dialog.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      root.style.overflow = before.root;
      document.body.style.overflow = before.body;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="sheet-layer fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="sheet-backdrop absolute inset-0" onClick={onClose} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`sheet-card motion-once relative flex w-full flex-col outline-none sm:max-w-3xl ${className}`}
        style={style}
      >
        {children}
      </div>
    </div>
  );
}

export function CloseButton({ onClick, label = "Close", className = "" }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={`icon-button grid h-11 w-11 shrink-0 place-items-center ${className}`}>
      <X className="h-5 w-5" strokeWidth={3} />
    </button>
  );
}
