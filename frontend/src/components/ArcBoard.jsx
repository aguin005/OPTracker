import { useMemo } from "react";
import { vignette } from "../artwork";
import { ARCS, arcNumber } from "../data";
import { useElementSize } from "../hooks";
import { boxOf, rowPanels } from "../panels";
import { Cut, NextBurst, Sfx, Splat, Stamp } from "./manga";
import { ProgressBar, Reveal } from "./ui";

// The page is cut into rows of panels. Each row has a height (measured at
// its left edge), dividers as [fraction of the width, slant] (see
// rowPanels), and optionally a `tilt`: how much lower its bottom edge sits at
// the right than at the left. The next row's top follows that edge. A
// `bleed` row runs off both sides of the page, like a splash panel.
const PHONE_ROWS = [
  { h: 170, dividers: [[0.665, -24]] },
  { h: 192, bleed: true, tilt: -22 },
  { h: 166, dividers: [[0.3, 24]] },
  { h: 170, dividers: [[0.51, -18]], tilt: 0 },
  { h: 170, dividers: [[0.62, 22]], tilt: 20 },
  { h: 192, bleed: true },
  { h: 170, dividers: [[0.47, -20]] },
];

const WIDE_ROWS = [
  { h: 210, dividers: [[0.36, -24], [0.6, 20]], tilt: 24 },
  { h: 210, dividers: [[0.26, 24], [0.63, -22]] },
  { h: 210, dividers: [[0.33, -20], [0.68, 22]], tilt: -24 },
  { h: 210, dividers: [[0.42, 24], [0.72, -20]] },
];

const GAP = 8;

// The panels whose bottom right corner gets an ink splatter, where the
// gutters around it meet.
const SPLATS_PHONE = [0, 3, 7, 10];
const SPLATS_WIDE = [0, 4, 6, 10];

// Every panel's corner points for a page `W` wide whose side margins are
// `bleed` wide, in reading order, and the page's total height.
function pageLayout(W, bleed) {
  const rows = W < 640 ? PHONE_ROWS : WIDE_ROWS;
  const panels = [];
  let top = () => 0;
  let bottomEdge = 0;
  for (const row of rows) {
    const y0 = top(0) + row.h;
    const tilt = row.tilt ?? 0;
    const bottom = (x) => y0 + (tilt * x) / W;
    const x0 = row.bleed ? -bleed : 0;
    const x1 = row.bleed ? W + bleed : W;
    const dividers = (row.dividers ?? []).map(([frac, slant]) => [frac * W, slant]);
    for (const points of rowPanels(x0, x1, top, bottom, dividers, GAP)) {
      panels.push({ points, bleed: row.bleed ? bleed : 0 });
    }
    bottomEdge = Math.max(bottom(x0), bottom(x1));
    top = (x) => bottom(x) + GAP;
  }
  return { panels, height: Math.ceil(bottomEdge) };
}

// Sound effects lean a different way on each panel.
const LEANS = [-6, -8, -10, 4, 3, -6, 5, -7, 6, -4, 8, -5];

function ArcPanel({ arc, index, watched, isNext, geo, bleed, onOpen }) {
  const { w, h, local } = geo;
  const [tl, tr, br, bl] = local;
  const cleared = watched >= arc.episodes;
  const dark = arc.id === "thriller-bark";
  const art = useMemo(() => vignette(arc.id, w, h, `arc${index}`), [arc.id, w, h, index]);

  const left = Math.max(tl[0], bl[0], bleed);
  const right = w - Math.min(tr[0], br[0], w - bleed);
  const inner = w - left - right;
  const narrow = inner < 150;
  const flat = Math.abs(br[1] - bl[1]) < 2 && !bleed;
  // Lettered down the side of narrow panels, small enough to stay clear of the caption.
  const sfxTop = Math.max(tl[1], tr[1]) + (narrow ? 34 : 30);
  const glyphs = [...arc.sfx].length;
  const sfxSize = Math.round(
    narrow ? Math.max(14, Math.min(22, (h - sfxTop - 70) / glyphs)) : Math.max(18, Math.min(34, h * (bleed ? 0.17 : 0.12)))
  );
  const caption = flat
    ? { left, bottom: h - bl[1], right: narrow ? right : undefined }
    : { left: left + 10, bottom: h - Math.min(br[1], bl[1]) + 12 };

  return (
    <Reveal as="li" delay={(index % 3) * 70} className="absolute" style={{ left: geo.left, top: geo.top, width: w, height: h }}>
      <Cut
        as="button"
        type="button"
        geo={{ ...geo, left: 0, top: 0 }}
        edges={bleed ? [[0, 1], [2, 3]] : undefined}
        dark={dark}
        id={`arc-${arc.id}`}
        onClick={() => onOpen(arc.id)}
        aria-label={`Arc ${index + 1}, ${arc.name}: ${watched} of ${arc.episodes} episodes watched${cleared ? ", cleared" : ""}${
          isNext ? ", next up" : ""
        }${arc.current ? ", airing now" : ""}`}
        className={`arc-panel ${dark ? "panel-dark" : "panel"}`}
      >
        <svg className="arc-art" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
        <span aria-hidden="true" className={`arc-number ${dark ? "arc-number-light" : ""}`} style={{ left: Math.max(tl[0], bleed ? bleed + 8 : 0), top: tl[1] }}>
          {arcNumber(index)}
        </span>
        {arc.current && (
          <span aria-hidden="true" className="airing" style={{ left: Math.max(tl[0], bleed ? bleed + 8 : 0), top: tl[1] + 34 }}>
            <span className="airing-dot motion-loop" />
            Airing
          </span>
        )}
        {isNext && (
          <NextBurst className="absolute" style={{ left: Math.max(tl[0], bleed) + (narrow ? 4 : 48), top: tl[1] + (narrow ? 40 : 6), "--s": narrow ? 0.74 : 1 }} />
        )}
        <Sfx
          text={arc.sfx}
          size={sfxSize}
          rotate={narrow ? 0 : LEANS[index]}
          vertical={narrow}
          light={dark}
          className="absolute"
          style={{ right: right + (cleared ? 54 : 16), top: sfxTop }}
        />
        {cleared && <Stamp className="absolute" style={{ right: right + 8, top: tr[1] + 8 }} />}
        <span aria-hidden="true" className={`arc-cap ${flat ? "" : "arc-cap-float"} ${flat && narrow ? "arc-cap-full" : ""}`} style={caption}>
          <span className="arc-name" style={{ fontSize: isNext ? 26 : narrow ? 19 : 22 }}>
            {arc.short}
          </span>
          <span className="arc-status">
            {watched} / {arc.episodes}
          </span>
          {watched > 0 && !cleared && <ProgressBar value={watched / arc.episodes} label={`${arc.name} progress`} className="arc-meter" />}
        </span>
      </Cut>
    </Reveal>
  );
}

// Every arc as a panel on one manga page, with gutters cut at angles and two
// panels that bleed off the sides on phones. Tapping one opens its page of
// episodes.
export default function ArcBoard({ watchedByArc, nextIndex, bleed, onOpenArc }) {
  const [ref, { w: W }] = useElementSize();
  const layout = useMemo(() => (W ? pageLayout(W, bleed) : null), [W, bleed]);

  return (
    <div className="relative">
      <ol ref={ref} className="arc-page relative" style={{ height: layout?.height ?? 1200 }}>
        {layout &&
          ARCS.map((arc, index) => {
            const { points, bleed: rowBleed } = layout.panels[index];
            return (
              <ArcPanel
                key={arc.id}
                arc={arc}
                index={index}
                watched={watchedByArc[arc.id]?.length ?? 0}
                isNext={index === nextIndex}
                geo={boxOf(points)}
                bleed={rowBleed}
                onOpen={onOpenArc}
              />
            );
          })}
      </ol>
      {layout &&
        (W < 640 ? SPLATS_PHONE : SPLATS_WIDE).map((index) => {
          const [x, y] = layout.panels[index].points[2];
          return <Splat key={index} x={x + GAP / 2} y={y + GAP / 2} r={W < 640 ? 10 : 12} seed={index * 7 + 3} />;
        })}
    </div>
  );
}
