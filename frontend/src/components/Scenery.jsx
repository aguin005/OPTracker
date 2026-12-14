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

// A little ship for the map: a black hull, two outlined sails, and a flag.
export function Ship({ className = "", style }) {
  return (
    <svg viewBox="0 0 64 56" className={`ink-wobble-fine ${className}`} style={style} aria-hidden="true">
      <path d="M22 44 V10 M38 44 V4" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M38 3 Q45 0 52 3 L51 11 Q45 9 38 11 Z" fill={INK} />
      <circle cx="44.5" cy="6.4" r="1.7" fill={PAPER} />
      <path d="M30 12 L46 13 Q49 22 46 31 L30 30 Q27 21 30 12 Z" fill={PAPER} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 18 L29 19 Q31 26 29 34 L14 33 Q11 26 14 18 Z" fill={PAPER} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M36 21 q5 -2 8 0 M19 26 q4 -2 7 0" stroke={INK} strokeWidth="1.2" fill="none" />
      <path d="M4 40 L58 41 L62 35 L57 52 L14 53 Q7 48 4 40 Z" fill={INK} />
      <path d="M10 46 Q32 49 56 46" stroke={PAPER} strokeWidth="1.3" fill="none" />
    </svg>
  );
}
