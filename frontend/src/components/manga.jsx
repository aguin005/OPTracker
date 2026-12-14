import { useElementSize } from "../hooks";
import { outline } from "../panels";
import { INK, PAPER, burst } from "../pen";
import { Reveal } from "./ui";

// The building blocks of a manga page: panels cut at an angle, sound effects
// lettered in katakana, kanji placards, corner tags, narration boxes and
// stamps. The styles they use are in index.css under "Manga page".

const r1 = (n) => Math.round(n * 10) / 10;

function pathOf(points, edges) {
  const pt = ([x, y]) => `${r1(x)} ${r1(y)}`;
  if (edges) return edges.map(([a, b]) => `M${pt(points[a])}L${pt(points[b])}`).join("");
  return `M${points.map(pt).join("L")}Z`;
}

// A panel with any number of straight sides, cut out with clip-path. Its
// 3px frame is drawn along the cut by an SVG laid over the top: the stroke is
// 6px wide and the outer half falls outside the clip.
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
  const clipPath = local ? `polygon(${local.map(([x, y]) => `${r1(x)}px ${r1(y)}px`).join(", ")})` : undefined;
  const d = local ? pathOf(local) : "";

  return (
    <Tag
      ref={geo ? undefined : ref}
      className={`cut ${dark ? "cut-dark" : ""} ${className}`}
      style={{ ...place, ...style, clipPath }}
      {...rest}
    >
      {children}
      {local && (
        <svg className="cut-frame" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="cut-ring" d={d} />
          <path className="cut-gap" d={d} />
          <path className="cut-line" d={edges ? pathOf(local, edges) : d} />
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
      <svg viewBox="0 0 96 58">
        <path d={NEXT_BURST} />
      </svg>
      <span>NEXT!!</span>
    </span>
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
        <Placard>{kanji}</Placard>
      </div>
      {note && <Narration className="mt-3">{note}</Narration>}
    </Reveal>
  );
}
