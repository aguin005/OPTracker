import { useRef } from "react";
import { useParallax } from "../hooks";
import { burstPath } from "../shapes";

// Original artwork for the logbook: thick ink outlines over flat color, with
// halftone shading, drawn without copying any of the series' characters,
// ships, or logos. All of it is decorative, so it's hidden from screen
// readers. Looping animations use the `motion-loop` class, which pauses them
// when reduced motion is requested.

export const INK = "#1D1611";
export const PARCHMENT = "#F6ECD2";
const WOOD = "#8A5530";
const WOOD_DARK = "#5A341B";
const WOOD_LIGHT = "#B07A4A";
const RED = "#D42A2A";
const STRAW = "#F3C534";
const CLOUD = "#FFFBF2";

// A classic skull and crossbones. `crowned` is the reward for 100% progress.
export function JollyRoger({ size = 64, ink = INK, paper = PARCHMENT, crowned = false, className = "" }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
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
      {crowned && (
        <path
          d="M31 24 L35 7 L43 17 L50 3 L57 17 L65 7 L69 24 Z"
          fill={STRAW}
          stroke={ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export function ImpactBurst({ fill = STRAW, stroke = INK, spikes = 14, seed = 1, className = "", style }) {
  return (
    <svg viewBox="-2 -2 104 104" className={className} style={style} aria-hidden="true">
      <path d={burstPath(spikes, 0.62, seed)} fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

// Manga speed lines radiating from the center of a square, worked out once.
const SPEED_LINES = (() => {
  const count = 54;
  const point = (r, a) => `${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`;
  const paths = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 4) * 0.015;
    const spread = 0.012 + (i % 5) * 0.005;
    const inner = 30 + ((i * 7) % 9) * 2;
    paths.push(`M${point(inner, angle)} L${point(80, angle - spread)} L${point(80, angle + spread)} Z`);
  }
  return paths.join(" ");
})();

export function SpeedLines({ color = INK, className = "" }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <path d={SPEED_LINES} fill={color} />
    </svg>
  );
}

// A small caravel with its bow to the right: a wooden hull with plank lines,
// patched canvas sails, and a skull and crossbones flying from the mast.
export function Ship({ className = "", style }) {
  return (
    <svg viewBox="0 0 240 190" className={className} style={style} aria-hidden="true">
      <g stroke={INK} strokeWidth="1.4">
        <path d="M121 10 L30 118" />
        <path d="M121 10 L210 116" />
      </g>

      <path d="M214 114 L238 96" stroke={WOOD_DARK} strokeWidth="5" strokeLinecap="round" />
      <path
        d="M126 18 Q172 64 234 98 L176 116 Q160 70 126 18 Z"
        fill={PARCHMENT}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M140 46 Q170 80 206 100" fill="none" stroke={INK} strokeWidth="1.5" />

      <rect x="117.5" y="6" width="7" height="117" rx="2" fill={WOOD_DARK} stroke={INK} strokeWidth="1.5" />

      <g className="ship-flag motion-loop">
        <path
          d="M124 4 Q138 0 152 6 Q162 10 168 8 L168 28 Q158 30 150 26 Q138 22 124 26 Z"
          fill={INK}
          stroke={INK}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <svg x="137" y="6" width="18" height="18" viewBox="0 0 100 100">
          <JollyRoger size={100} ink={PARCHMENT} paper={INK} />
        </svg>
      </g>

      <path
        d="M144 22 Q121 16 98 22 Q94 34 98 46 Q121 41 144 46 Q148 34 144 22 Z"
        fill={PARCHMENT}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M106 30 Q121 27 136 30" fill="none" stroke={INK} strokeWidth="1.4" />
      <path
        d="M160 52 Q121 44 82 52 Q74 78 82 104 Q121 96 160 104 Q168 78 160 52 Z"
        fill={PARCHMENT}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* A red painted band across the mainsail, and a square patch sewn on. */}
      <path d="M80 62 Q121 55 162 62 L163 70 Q121 63 79 70 Z" fill={RED} />
      <rect x="138" y="80" width="12" height="11" fill="#E4D3AC" stroke={INK} strokeWidth="1.2" strokeDasharray="2 1.6" />
      <path d="M90 74 Q86 86 90 98 M152 74 Q156 86 152 96" fill="none" stroke={INK} strokeWidth="1.4" />
      <svg x="104" y="68" width="34" height="34" viewBox="0 0 100 100">
        <JollyRoger size={100} />
      </svg>
      <rect x="94" y="18" width="54" height="5" rx="2.5" fill={WOOD_DARK} stroke={INK} strokeWidth="1" />
      <rect x="78" y="48" width="86" height="6" rx="3" fill={WOOD_DARK} stroke={INK} strokeWidth="1" />

      <path
        d="M226 108 Q204 122 180 122 H46 L14 104 Q18 152 44 170 H170 Q210 162 226 108 Z"
        fill={WOOD}
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M20 120 Q28 128 46 128 H186 Q208 126 222 114 M24 136 Q34 143 50 143 H180 Q202 141 216 128 M32 152 Q42 158 58 158 H172 Q194 156 206 145"
        fill="none"
        stroke={WOOD_DARK}
        strokeWidth="2"
      />
      <path d="M40 166 Q46 170 50 170 H168 Q190 168 200 158" fill="none" stroke={WOOD_LIGHT} strokeWidth="2" />
      <path d="M46 122 V113 H184 V122" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {[60, 74, 88, 102, 116, 130, 144, 158, 172].map((x) => (
        <path key={x} d={`M${x} 113 V122`} stroke={INK} strokeWidth="2" />
      ))}
      <rect x="24" y="94" width="38" height="28" rx="3" fill={PARCHMENT} stroke={INK} strokeWidth="3" />
      <rect x="32" y="100" width="8" height="8" rx="1.5" fill={INK} />
      <rect x="46" y="100" width="8" height="8" rx="1.5" fill={INK} />
      {[78, 106, 134, 162].map((x) => (
        <circle key={x} cx={x} cy="136" r="5" fill={STRAW} stroke={INK} strokeWidth="2.2" />
      ))}
    </svg>
  );
}

const CLOUD_SHAPES = (
  <>
    <circle cx="42" cy="44" r="18" />
    <circle cx="72" cy="32" r="26" />
    <circle cx="106" cy="36" r="22" />
    <circle cx="132" cy="48" r="14" />
    <rect x="24" y="44" width="122" height="20" rx="10" />
  </>
);

// Two layers of clouds drifting at different speeds: small, faint ones far
// away and bigger ones up close, which move faster. The page also scrolls
// them at different rates (see .parallax-far and .parallax-near).
const CLOUD_LAYERS = {
  far: [
    { top: "9%", width: 110, duration: 140, delay: -30 },
    { top: "30%", width: 80, duration: 120, delay: -95 },
    { top: "18%", width: 130, duration: 160, delay: -140 },
  ],
  near: [
    { top: "4%", width: 230, duration: 70, delay: -12 },
    { top: "26%", width: 160, duration: 58, delay: -38 },
    { top: "14%", width: 200, duration: 84, delay: -64 },
  ],
};

// Fat ink shapes first, then the cloud color on top, which leaves only the
// outer edge inked, then a band of shadow along the bottom.
export function Clouds({ layer = "near", className = "" }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {CLOUD_LAYERS[layer].map((cloud, i) => (
        <svg
          key={i}
          viewBox="-4 -4 168 80"
          className={`cloud motion-loop absolute left-0 ${layer === "far" ? "opacity-70" : ""}`}
          style={{
            top: cloud.top,
            width: cloud.width,
            animationDuration: `${cloud.duration}s`,
            animationDelay: `${cloud.delay}s`,
          }}
        >
          <g fill={INK} stroke={INK} strokeWidth="6">
            {CLOUD_SHAPES}
          </g>
          <g fill={CLOUD}>{CLOUD_SHAPES}</g>
          <rect x="26" y="52" width="118" height="10" rx="5" fill="#CFE8EF" />
          <path d="M62 22 Q72 14 84 18" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}

const GULLS = [
  { top: "20%", size: 34, duration: 26, delay: -6 },
  { top: "31%", size: 24, duration: 34, delay: -20 },
  { top: "13%", size: 20, duration: 40, delay: -31 },
];

export function Gulls() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {GULLS.map((gull, i) => (
        <div
          key={i}
          className="gull motion-loop absolute left-0"
          style={{ top: gull.top, animationDuration: `${gull.duration}s`, animationDelay: `${gull.delay}s` }}
        >
          <svg viewBox="0 0 40 16" width={gull.size} className="overflow-visible">
            <path
              className="gull-wings motion-loop"
              d="M2 9 Q10 0 20 9 Q30 0 38 9"
              fill="none"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}

// A cartoon sun with ink rays that slowly turn.
export function Sun({ className = "" }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g className="sun-rays motion-loop">
        {rays.map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg} 50 50)`}
            d="M50 2 L55 20 L45 20 Z"
            fill={STRAW}
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        ))}
      </g>
      <circle cx="50" cy="50" r="27" fill={STRAW} stroke={INK} strokeWidth="3.5" />
      <path d="M36 44 Q42 34 52 33" fill="none" stroke="#FFF3C4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

// One wave tile. Its start and end match in height and slope, so two copies
// side by side scroll forever without a visible seam. The shape is used as a
// mask over a CSS fill, so halftone dots stay crisp at any width.
const WAVE_FILL = "M0 40 C120 10 240 10 360 40 S600 70 720 40 S960 10 1080 40 S1320 70 1440 40 V120 H0 Z";
const WAVE_CREST = "M0 40 C120 10 240 10 360 40 S600 70 720 40 S960 10 1080 40 S1320 70 1440 40";
const WAVE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 120' preserveAspectRatio='none'><path d='${WAVE_FILL}'/></svg>`
)}")`;
const WAVE_MASK_STYLE = {
  maskImage: WAVE_MASK,
  WebkitMaskImage: WAVE_MASK,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

export function Waves({ layers }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0">
      {layers.map((layer, i) => (
        <div
          key={i}
          className="wave-bob motion-loop absolute inset-x-0 bottom-0 overflow-hidden"
          style={{ height: layer.height, animationDelay: `${layer.delay ?? 0}s` }}
        >
          {/* Each of the two tiles is at least 720px wide so the waves stay
              gentle on phones. The track slides by exactly one tile (-50%). */}
          <div
            className="wave-track motion-loop flex h-full w-[200%] min-w-[1440px]"
            style={{
              animationDuration: `${layer.speed}s`,
              animationDelay: `${layer.delay ?? 0}s`,
              animationDirection: layer.reverse ? "reverse" : "normal",
            }}
          >
            {[0, 1].map((copy) => (
              <div key={copy} className="relative h-full w-1/2">
                <div className={`absolute inset-0 ${layer.tone}`} style={WAVE_MASK_STYLE} />
                <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                  <path d={WAVE_CREST} fill="none" stroke={INK} strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  <path
                    d={WAVE_CREST}
                    transform="translate(0 7)"
                    fill="none"
                    stroke={layer.crest}
                    strokeWidth="3"
                    strokeDasharray="60 40"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// A compass rose: red north point, ink and paper half points, and a ring of
// ticks. `spinning` turns the points once, used when the compass menu opens.
export function CompassRose({ className = "", spinning = false }) {
  const ticks = Array.from({ length: 32 }, (_, i) => i * 11.25);
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={PARCHMENT} stroke={INK} strokeWidth="3.5" />
      <circle cx="50" cy="50" r="39" fill="none" stroke={INK} strokeWidth="1.5" />
      {ticks.map((deg) => (
        <path
          key={deg}
          transform={`rotate(${deg} 50 50)`}
          d={deg % 90 === 0 ? "M50 4 V13" : "M50 6 V10"}
          stroke={INK}
          strokeWidth={deg % 45 === 0 ? 2.4 : 1.2}
        />
      ))}
      <g className={spinning ? "compass-spin" : ""}>
        {[45, 135, 225, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d="M50 22 L54 50 L50 50 Z" fill={INK} />
            <path d="M50 22 L46 50 L50 50 Z" fill={PARCHMENT} stroke={INK} strokeWidth="1.2" />
          </g>
        ))}
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d="M50 12 L57 50 L50 50 Z" fill={deg === 0 ? RED : INK} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M50 12 L43 50 L50 50 Z" fill={PARCHMENT} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        ))}
        <circle cx="50" cy="50" r="5" fill={STRAW} stroke={INK} strokeWidth="2" />
      </g>
    </svg>
  );
}

// A ship's wheel, `turn` degrees around. Eight spokes with handles, a double
// wooden rim, and a brass hub.
export function ShipWheel({ turn = 0, className = "" }) {
  const spokes = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <g className="wheel-turn" style={{ transform: `rotate(${turn}deg)` }}>
        {spokes.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <rect x="56.5" y="2" width="7" height="22" rx="3.5" fill={WOOD} stroke={INK} strokeWidth="2.5" />
            <rect x="57.5" y="20" width="5" height="34" fill={WOOD_LIGHT} stroke={INK} strokeWidth="2" />
          </g>
        ))}
        <circle cx="60" cy="60" r="36" fill="none" stroke={INK} strokeWidth="11" />
        <circle cx="60" cy="60" r="36" fill="none" stroke={WOOD} strokeWidth="6.5" />
        <circle cx="60" cy="60" r="36" fill="none" stroke={WOOD_DARK} strokeWidth="1.2" strokeDasharray="5 7" />
        <circle cx="60" cy="60" r="12" fill={WOOD} stroke={INK} strokeWidth="3" />
        <circle cx="60" cy="60" r="5.5" fill={STRAW} stroke={INK} strokeWidth="2" />
      </g>
    </svg>
  );
}

// A Log Pose: a glass bubble on a leather wrist strap, with a needle that
// wobbles while it settles on the next island.
export function LogPose({ className = "" }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <rect x="2" y="50" width="76" height="16" rx="6" fill={WOOD} stroke={INK} strokeWidth="3" />
      <path d="M8 58 H72" stroke={WOOD_DARK} strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="24" y="48" width="32" height="20" rx="4" fill={WOOD_DARK} stroke={INK} strokeWidth="3" />
      <rect x="28" y="40" width="24" height="12" rx="2" fill={STRAW} stroke={INK} strokeWidth="3" />
      <circle cx="40" cy="25" r="21" fill="#D6F0F4" stroke={INK} strokeWidth="3.5" />
      <path d="M26 17 Q31 9 40 8" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      <g className="logpose-needle motion-loop">
        <path d="M40 9 L44 25 L36 25 Z" fill={RED} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M40 41 L44 25 L36 25 Z" fill={PARCHMENT} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      </g>
      <circle cx="40" cy="25" r="3" fill={INK} />
    </svg>
  );
}

const BACK_WAVES = [
  { tone: "sea-far", crest: "#DDF3F6", height: 150, speed: 34, delay: -4 },
  { tone: "sea-mid", crest: "#DDF3F6", height: 112, speed: 24, delay: -11, reverse: true },
];
const FRONT_WAVES = [{ tone: "sea-near", crest: "#9FDAE5", height: 66, speed: 15, delay: -6 }];

// The splash at the top of the page: a bright sky with a turning sunburst,
// sun, two layers of clouds, gulls, and a ship riding three layers of waves.
// Scrolling moves the sky's layers at different speeds for depth.
export function SeaScene({ className = "", shipClassName = "", children }) {
  const scene = useRef(null);
  useParallax(scene);
  return (
    <div ref={scene} className={`sea-scene relative overflow-hidden ${className}`}>
      <div aria-hidden="true" className="sky-tone absolute inset-0" />
      <div aria-hidden="true" className="parallax-far absolute inset-0">
        <div className="sunburst motion-loop" />
      </div>
      <div aria-hidden="true" className="parallax-sun absolute left-[5%] top-[9%] w-16 sm:left-[9%] sm:w-24">
        <Sun className="h-auto w-full" />
      </div>
      <Clouds layer="far" className="parallax-far" />
      <Clouds layer="near" className="parallax-near" />
      <Gulls />
      <div className="parallax-title relative z-10">{children}</div>
      <Waves layers={BACK_WAVES} />
      <div aria-hidden="true" className={`ship-drift motion-loop pointer-events-none absolute ${shipClassName}`}>
        <div className="ship-bob motion-loop">
          <Ship className="h-auto w-full" />
        </div>
      </div>
      <Waves layers={FRONT_WAVES} />
    </div>
  );
}
