import { mapShip } from "../artwork";
import { INK, PAPER } from "../pen";

// Small pen-and-ink pieces used around the page, drawn without copying any of
// the series' characters, ships, or logos, and roughed up by the ink wobble
// filter from sketch.js. All of it is decorative, so it's hidden from screen
// readers. Looping animations use the `motion-loop` class, which pauses them
// when reduced motion is requested.

// A plain skull and crossbones.
export function JollyRoger({ size = 64, ink = INK, paper = PAPER, className = "" }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`ink-wobble-fine ${className}`} aria-hidden="true">
      <g fill={ink}>
        {[34, -34].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 62)`}>
            <rect x="12" y="58" width="76" height="9" rx="4.5" />
            <circle cx="13" cy="57" r="5.5" />
            <circle cx="13" cy="68" r="5.5" />
            <circle cx="87" cy="57" r="5.5" />
            <circle cx="87" cy="68" r="5.5" />
          </g>
        ))}
        <circle cx="50" cy="44" r="23" />
        <rect x="37" y="54" width="26" height="18" rx="6" />
      </g>
      <g fill={paper}>
        <ellipse cx="41" cy="45" rx="6.5" ry="7.5" />
        <ellipse cx="59" cy="45" rx="6.5" ry="7.5" />
        <path d="M50 53 L46.5 59 H53.5 Z" />
        <rect x="43" y="64" width="2.2" height="8" rx="1" />
        <rect x="48.9" y="64" width="2.2" height="8" rx="1" />
        <rect x="54.8" y="64" width="2.2" height="8" rx="1" />
      </g>
    </svg>
  );
}

// A compass rose in pen: an inked north point, outlined points elsewhere, and
// a ring of ticks. `spinning` turns the points once, used when the menu opens.
export function CompassRose({ className = "", spinning = false }) {
  const ticks = Array.from({ length: 32 }, (_, i) => i * 11.25);
  return (
    <svg viewBox="0 0 100 100" className={`ink-wobble-fine ${className}`} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={PAPER} stroke={INK} strokeWidth="3.5" />
      <circle cx="50" cy="50" r="39" fill="none" stroke={INK} strokeWidth="1.4" />
      {ticks.map((deg) => (
        <path
          key={deg}
          transform={`rotate(${deg} 50 50)`}
          d={deg % 90 === 0 ? "M50 4 V13" : "M50 6 V10"}
          stroke={INK}
          strokeWidth={deg % 45 === 0 ? 2.4 : 1.1}
        />
      ))}
      <g className={spinning ? "compass-spin" : ""}>
        {[45, 135, 225, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d="M50 24 L54 50 L50 50 Z" fill={INK} />
            <path d="M50 24 L46 50 L50 50 Z" fill={PAPER} stroke={INK} strokeWidth="1.2" />
          </g>
        ))}
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d="M50 12 L57 50 L50 50 Z" fill={INK} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M50 12 L43 50 L50 50 Z" fill={deg === 0 ? INK : PAPER} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        ))}
        <circle cx="50" cy="50" r="5" fill={PAPER} stroke={INK} strokeWidth="2.2" />
      </g>
    </svg>
  );
}

// The little ship for the map: the splash's caravel, simplified to read at
// thumbnail size (see mapShip in artwork.js).
const SHIP_ART = mapShip();

export function Ship({ className = "", style }) {
  return <svg viewBox="0 0 64 56" className={`ink-wobble-fine ${className}`} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: SHIP_ART }} />;
}
