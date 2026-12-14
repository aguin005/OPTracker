import { useEffect, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { SHAPES } from "../panels";
import { Cut } from "./manga";
import { CompassRose } from "./Scenery";

// The four sections of the page, one per point of the compass.
const DESTINATIONS = [
  { point: "N", id: "log", label: "Captain's Log" },
  { point: "E", id: "voyage", label: "The Voyage" },
  { point: "S", id: "arcs", label: "Anime Log" },
  { point: "W", id: "shelf", label: "Manga Log" },
];

function MenuItem({ badge, onClick, children }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className="compass-item flex w-full items-center gap-3 px-3 py-2 text-left">
      <span aria-hidden="true" className="compass-badge grid shrink-0 place-items-center">
        {badge}
      </span>
      <span>{children}</span>
    </button>
  );
}

// A compass that floats in the corner of the screen. Tapping it spins the
// rose and opens a panel: the page's four sections to sail to, then the
// ship's papers (backups and starting over).
export default function CompassMenu({ onSailTo, onExport, onImport, onStartOver }) {
  const [open, setOpen] = useState(false);
  // Bumped on every open, so the spin restarts each time.
  const [spins, setSpins] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    function handleKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  function toggle() {
    if (!open) setSpins((n) => n + 1);
    setOpen(!open);
  }

  function choose(action) {
    setOpen(false);
    action();
  }

  const papers = [
    { icon: Download, label: "Export backup", action: onExport },
    { icon: Upload, label: "Import backup", action: onImport },
    { icon: RotateCcw, label: "Start over", action: onStartOver },
  ];

  return (
    <div className="safe-corner fixed z-40">
      {open && <div className="fixed inset-0" onClick={() => setOpen(false)} />}
      <button
        type="button"
        onClick={toggle}
        aria-label="Menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className="compass-button relative grid h-14 w-14 place-items-center rounded-full"
      >
        <CompassRose key={spins} spinning={spins > 0} className="h-full w-full" />
      </button>

      {open && (
        <Cut role="menu" aria-label="Menu" shape={SHAPES.tilted} className="compass-chart panel motion-once absolute right-0 mt-3 w-64">
          <div className="px-2 pb-3 pt-4">
            <p className="kicker px-3 pb-1">Set a course</p>
            {DESTINATIONS.map((place) => (
              <MenuItem key={place.id} badge={place.point} onClick={() => choose(() => onSailTo(place.id))}>
                {place.label}
              </MenuItem>
            ))}
            <div aria-hidden="true" className="chart-rule mx-3 my-2" />
            <p className="kicker px-3 pb-1">Ship&apos;s papers</p>
            {papers.map(({ icon: Icon, label, action }) => (
              <MenuItem key={label} badge={<Icon className="h-3.5 w-3.5" strokeWidth={2.75} />} onClick={() => choose(action)}>
                {label}
              </MenuItem>
            ))}
          </div>
        </Cut>
      )}
    </div>
  );
}
