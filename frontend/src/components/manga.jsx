import { useElementSize } from "../hooks";
import { outline, sketchPanel } from "../panels";
import { INK, PAPER, burst, splatter } from "../pen";
import { Reveal } from "./ui";

// The building blocks of a manga page: panels cut at an angle, sound effects
// lettered in katakana, kanji placards, corner tags, narration boxes and
// stamps. The styles they use are in index.css under "Manga page".

const r1 = (n) => Math.round(n * 10) / 10;

// A panel with any number of sides, cut out with clip-path and inked by
// hand: the cut wobbles a little, the frame is drawn along its own shaky line
// so it swells and thins, and a few stray strokes run past the corners (see
// sketchPanel in panels.js). The frame's outer half falls outside the clip.
//  - `geo` places it on a measured page: { left, top, w, h, local } from boxOf.
//  - `shape(w, h)` instead lets it sit in the normal flow, measure itself, and
//    return its own corner points (or { points, edges }).
//  - `edges` lists which sides get a frame, as pairs of point indexes, for
//    panels that bleed off the page. All sides by default.
//  - `dark` is for panels filled with ink, so the keyboard focus frame shows.
export function Cut({ as: Tag = "div", geo, shape, edges: frameEdges, dark = false, className = "", style, children, ...rest }) {
  const [ref, size] = useElementSize();
  let w = 0;
  let h = 0;
  let local = null;
  let edges = frameEdges;
  if (geo) {
    ({ w, h, local } = geo);
  } else if (shape && size.w && size.h) {
    ({ w, h } = size);
    const drawn = shape(w, h);
    local = Array.isArray(drawn) ? drawn : drawn.points;
    if (drawn.edges) edges = drawn.edges;
  }

  const place = geo ? { position: "absolute", left: geo.left, top: geo.top, width: w, height: h } : null;
  const ink = local ? sketchPanel(local, edges) : null;
  const clipPath = ink ? `polygon(${ink.clip.map(([x, y]) => `${r1(x)}px ${r1(y)}px`).join(", ")})` : undefined;

  return (
    <Tag
      ref={geo ? undefined : ref}
      className={`cut ${dark ? "cut-dark" : ""} ${className}`}
      style={{ ...place, ...style, clipPath }}
      {...rest}
    >
      {children}
      {ink && (
        <svg className="cut-frame" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="cut-ring" d={ink.ring} />
          <path className="cut-gap" d={ink.ring} />
          <path className="cut-line" d={ink.line} />
          <path className="cut-stray" d={ink.strays} />
        </svg>
      )}
    </Tag>
  );
}

// How each glyph of a sound effect is knocked about, so the lettering looks
// hand drawn: a tilt, a drop, and a size, in turn.
const TILT = [-7, 5, -3, 8, -5, 4, -8, 6];
const DROP = [0, 0.08, 0.16, 0.05, 0.18, 0.1, 0.2, 0.04];
const GROW = [1.04, 0.96, 1.1, 1, 1.14, 0.98, 1.08, 1.02];

// A sound effect in heavy katakana, each glyph at its own angle, outlined so
// it reads over artwork. `light` letters it in paper over dark panels.
// Decoration only: screen readers skip it.
export function Sfx({ text, size = 32, rotate = -8, vertical = false, light = false, className = "", style }) {
  const ink = light ? PAPER : INK;
  const edge = light ? INK : PAPER;
  return (
    <span
      aria-hidden="true"
      className={`sfx ${vertical ? "sfx-vertical" : ""} ${className}`}
      style={{
        fontSize: size,
        color: ink,
        textShadow: outline(Math.max(2.5, size * 0.09), edge),
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      {[...text].map((ch, i) => {
        const long = ch === "ー";
        const transform = long
          ? vertical
            ? "rotate(90deg) scaleX(1.4)"
            : "scaleX(1.5)"
          : `rotate(${TILT[i % TILT.length]}deg) translate${vertical ? "X" : "Y"}(${DROP[i % DROP.length]}em) scale(${GROW[i % GROW.length]})`;
        return (
          <span key={i} className={long ? "sfx-long" : undefined} style={{ transform }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}

// A small italic chip translating the sound effect next to it.
export function SfxNote({ children, className = "", style }) {
  return (
    <span aria-hidden="true" className={`sfx-note ${className}`} style={style}>
      {children}
    </span>
  );
}

// Kanji written top to bottom on a black placard.
export function Placard({ children, light = false, className = "" }) {
  return (
    <span aria-hidden="true" className={`placard ${light ? "placard-light" : ""} ${className}`}>
      {children}
    </span>
  );
}

// A black label in the corner of a panel.
export function Tag({ children, light = false, className = "", style }) {
  return (
    <span className={`tag ${light ? "tag-light" : ""} ${className}`} style={style}>
      {children}
    </span>
  );
}

// A narration box: a bordered caption in lettering capitals.
export function Narration({ children, className = "" }) {
  return <p className={`narration ${className}`}>{children}</p>;
}

// A round seal in the corner of a finished arc. With a `label` it is an
// image for screen readers, without one it is decoration.
export function Stamp({ glyph = "済", label, className = "", style }) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <span {...a11y} className={`stamp ${className}`} style={style}>
      {glyph}
    </span>
  );
}

const NEXT_BURST = burst(48, 29, 46, 27, 12, 3, 0.2);

// The spiky "NEXT!!" balloon on the arc you're up to.
export function NextBurst({ className = "", style }) {
  return (
    <span aria-hidden="true" className={`next-burst ${className}`} style={style}>
      <svg viewBox="0 0 96 58" className="ink-wobble-fine">
        <path d={NEXT_BURST} />
      </svg>
      <span>NEXT!!</span>
    </span>
  );
}

// An ink splatter centred on (x, y), for the gutters and corners of a page.
// It sits over everything but lets taps through, and screen readers skip it.
export function Splat({ x, y, r = 8, seed = 1 }) {
  const size = Math.ceil(r * 8);
  return (
    <svg
      aria-hidden="true"
      className="splat ink-wobble-fine"
      viewBox={`0 0 ${size} ${size}`}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
    >
      <path d={splatter(size / 2, size / 2, r, seed)} />
    </svg>
  );
}

// A section's heading, laid out like the top of a manga chapter page: a
// kicker in italics, the title in tall capitals, the kanji on a placard, and
// an optional narration box under it.
export function SectionHead({ id, kicker, title, kanji, note }) {
  return (
    <Reveal className="mb-3 sm:mb-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="kicker">{kicker}</p>
          <h2 id={id} className="section-title">
            {title}
          </h2>
        </div>
        <span className="relative flex-none">
          <Placard>{kanji}</Placard>
          <Splat x={2} y={2} r={7} seed={kanji.charCodeAt(0)} />
        </span>
      </div>
      {note && <Narration className="mt-3">{note}</Narration>}
    </Reveal>
  );
}
