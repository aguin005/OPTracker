import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useInView } from "../hooks";
import { Ship } from "./Scenery";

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

// A logbook heading: a red wax-seal stamp with an icon, the title in rough
// pirate lettering over a stroke of yellow paint, and a note scribbled under
// it in marker.
export function SectionTitle({ icon: Icon, title, note }) {
  return (
    <Reveal className="mb-6 sm:mb-8">
      <div className="flex items-center gap-3 sm:gap-4">
        {Icon && (
          <span aria-hidden="true" className="title-seal grid shrink-0 place-items-center">
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </span>
        )}
        <h2 className="section-title font-display">{title}</h2>
      </div>
      {note && <p className="scribble mt-2 max-w-2xl sm:mt-3">{note}</p>}
    </Reveal>
  );
}

// A length of rope that fills a hemp-colored groove. `color` paints it in an
// arc's own color instead. Built from spans so it can sit inside a button.
export function ProgressBar({ value, label, color, className = "" }) {
  const percent = Math.max(0, Math.min(100, value * 100));
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={`rope-track block ${className}`}
    >
      <span
        className={`rope-fill block ${color ? "rope-fill-color" : ""}`}
        style={{ width: `${percent}%`, ...(color ? { "--fill": color } : null) }}
      />
    </span>
  );
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// A page that slides up over everything else: a sheet from the bottom on
// phones, a card in the middle on bigger screens. The page behind stops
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

export function CloseButton({ onClick, label = "Close" }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="icon-button grid h-10 w-10 shrink-0 place-items-center">
      <X className="h-5 w-5" strokeWidth={3} />
    </button>
  );
}

// The horizon between two sections: a line of sea with drifting wave marks,
// and a small ship bobbing along it, placed at `shipAt` percent across.
export function SeaDivider({ shipAt = 70, flip = false }) {
  return (
    <div aria-hidden="true" className="safe-x mx-auto my-10 max-w-5xl sm:my-14">
      <div className="sea-divider relative">
        <div className="sea-divider-water motion-loop" />
        <div className="absolute bottom-[13px] w-11 sm:w-12" style={{ left: `calc(${shipAt}% - 1.5rem)` }}>
          <div className={flip ? "-scale-x-100" : ""}>
            <div className="ship-bob motion-loop">
              <Ship className="h-auto w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
