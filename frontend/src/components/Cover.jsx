import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { splash } from "../artwork";
import { TOTAL_EPISODES, TOTAL_OMNIBUS } from "../data";
import { useCountUp, useElementSize } from "../hooks";
import { focusLines } from "../pen";
import HakiAura from "./HakiAura";
import { boxOf, rowPanels } from "../panels";
import { Cut, Placard, Sfx, SfxNote, Splat, Tag } from "./manga";
import { ProgressBar } from "./ui";

// Where everything on the cover goes for a page `W` pixels wide: the splash
// with its bottom cut at an angle, the four tallies under it following that
// angle, and the Continue button. Phones get two rows of two, wider screens
// one row of four.
function coverLayout(W) {
  const gap = 10;
  if (W < 700) {
    const splashH = Math.round(Math.min(470, Math.max(400, W * 1.15)));
    const slant = Math.round(W * 0.086);
    const top = (x) => splashH + gap - (slant * x) / W;
    const row1 = splashH + gap + 150;
    const row2Top = row1 + 8;
    const row2 = row2Top + 136;
    const goTop = row2 + 12;
    return {
      W,
      splashH,
      splash: [[0, 0], [W, 0], [W, splashH - slant], [0, splashH]],
      panels: [
        ...rowPanels(0, W, top, () => row1, [[W * 0.6, -22]]),
        ...rowPanels(0, W, () => row2Top, () => row2, [[W * 0.48, 18]]),
      ],
      go: [[10, goTop], [W, goTop], [W - 10, goTop + 56], [0, goTop + 56]],
      height: goTop + 56,
    };
  }
  const splashH = Math.round(Math.min(480, Math.max(400, W * 0.42)));
  const slant = 40;
  const top = (x) => splashH + gap - (slant * x) / W;
  const row = splashH + gap + 156;
  const goTop = row + 12;
  const goW = Math.min(440, W * 0.5);
  return {
    W,
    splashH,
    splash: [[0, 0], [W, 0], [W, splashH - slant], [0, splashH]],
    panels: rowPanels(0, W, top, () => row, [[W * 0.31, -20], [W * 0.53, 20], [W * 0.77, -20]]),
    go: [[W - goW + 10, goTop], [W, goTop], [W - 10, goTop + 56], [W - goW, goTop + 56]],
    height: goTop + 56,
  };
}

// Room to leave inside a panel so its content clears the slanted sides and
// the tag in its corner.
function padFor({ w, h, local }, tag = true) {
  const [tl, tr, br, bl] = local;
  return {
    paddingLeft: Math.max(tl[0], bl[0]) + 14,
    paddingRight: w - Math.min(tr[0], br[0]) + 14,
    paddingTop: Math.max(tl[1], tr[1]) + (tag ? 34 : 12),
    paddingBottom: h - Math.min(br[1], bl[1]) + 14,
  };
}

// A tag tucked into a panel's top left corner, tilted to run along the top
// edge so none of it hangs over the cut.
const cornerOf = ({ local }) => {
  const [[x0, y0], [x1, y1]] = local;
  return { left: x0, top: y0, transform: `rotate(${Math.atan2(y1 - y0, x1 - x0).toFixed(3)}rad)`, transformOrigin: "0 0" };
};

// Caveat Brush capitals and digits run a little under half as wide as their
// font size, so this is the largest size at which `chars` of them fit across
// `width` pixels, with some room to spare.
const fitTitle = (width, chars, max) => Math.floor(Math.min(max, width / (chars * 0.5)));

function Tally({ geo, label, value, total, big }) {
  const shown = useCountUp(value);
  const pad = padFor(geo);
  const room = geo.w - pad.paddingLeft - pad.paddingRight;
  const digits = String(total).length;
  // The tally at full size, then " / total" at about a third of it.
  const size = fitTitle(room, digits + (digits + 2) * 0.4, big);
  return (
    <Cut geo={geo} className="panel">
      <Tag style={cornerOf(geo)}>{label}</Tag>
      <div className="panel-body justify-end gap-2.5" style={pad}>
        <p className="tally" style={{ fontSize: size }}>
          {shown}
          <span className="tally-total" style={{ fontSize: Math.max(16, Math.round(size * 0.36)) }}>
            / {total}
          </span>
        </p>
        <ProgressBar value={value / total} label={label} />
      </div>
    </Cut>
  );
}

// The opening spread of the logbook: the title over a sea splash, then your
// tallies cut into panels underneath, and a button to pick up where you left off.
export default function Cover({ episodesWatched, omnibusCount, overall, rank, next, onOpenArc }) {
  const [ref, { w: W }] = useElementSize();
  const layout = useMemo(() => (W ? coverLayout(W) : null), [W]);
  const percent = Math.floor(overall * 100);

  const art = useMemo(() => (layout ? splash(layout.W, layout.splashH, "cover") : ""), [layout]);
  const geos = useMemo(() => layout && { splash: boxOf(layout.splash), panels: layout.panels.map(boxOf), go: boxOf(layout.go) }, [layout]);
  const rays = useMemo(() => {
    if (!geos) return "";
    const { w, h } = geos.panels[1];
    return focusLines(w / 2 + 6, h / 2 + 4, 46, 40, 50, 17, Math.hypot(w, h), 0.005, 0.012);
  }, [geos]);

  const titleSize = Math.round(Math.min(104, Math.max(46, W * 0.155)));
  const percentSize = Math.round(Math.min(60, W * 0.165));
  // The rank wraps between words, so size it to fit its longest word.
  let rankSize = 32;
  if (geos) {
    const pad = padFor(geos.panels[3]);
    const room = geos.panels[3].w - pad.paddingLeft - pad.paddingRight;
    const longest = Math.max(...rank.title.split(" ").map((word) => word.length));
    // Smaller when it has to wrap onto a second line, so both lines and the
    // note under them fit in the panel.
    const wraps = fitTitle(room, rank.title.length, 32) < 24;
    rankSize = fitTitle(room, longest, wraps ? 26 : 32);
  }
  const k = layout ? layout.splashH / 444 : 1;

  let goLabel = `Continue: ${next.arc.short}`;
  let goMore = next.episode ? `${W < 360 ? "Ep" : "Episode"} ${next.episode}` : "Open log";
  if (next.allClear) {
    goLabel = next.arc.current ? `Caught up: ${next.arc.short}` : "Voyage complete";
    goMore = "Open log";
  } else if (next.watched === 0) {
    goLabel = `${next.index === 0 ? "Set sail" : "Start"}: ${next.arc.short}`;
  }

  return (
    <div id="log" ref={ref} className="relative scroll-mt-4" style={{ height: layout?.height ?? "100svh" }}>
      {geos && (
        <>
          <Cut as="header" geo={geos.splash} className="panel splash">
            <svg className="ink-wobble absolute inset-0 h-full w-full" viewBox={`0 0 ${geos.splash.w} ${geos.splash.h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
            <div className="absolute left-[18px] top-[18px] max-w-[70%] sm:left-7 sm:top-7">
              <p className="kicker kicker-outline">A captain&apos;s logbook</p>
              <HakiAura intensity={0.7} reach={120} className="mt-1.5 inline-block">
                <h1 className="cover-title title-slam motion-once" style={{ fontSize: titleSize }}>
                  One Piece
                  <br />
                  Tracker
                </h1>
              </HakiAura>
            </div>
            <Placard light className="absolute right-4 top-[76px] sm:right-6 sm:top-[88px]">
              航海日誌
            </Placard>
            <Sfx
              text="ドドド"
              size={Math.round(50 * k)}
              rotate={-9}
              className="absolute"
              style={{ left: Math.min(186 * k, W * 0.46), top: geos.splash.h - 92 * k }}
            />
            <SfxNote className="absolute" style={{ left: Math.min(112 * k, W * 0.3), top: geos.splash.h - 54 * k, transform: "rotate(-9deg)" }}>
              Rumble
            </SfxNote>
          </Cut>

          <Tally geo={geos.panels[0]} label="Episodes watched" value={episodesWatched} total={TOTAL_EPISODES} big={W < 700 ? 60 : 64} />

          <Cut geo={geos.panels[1]} dark className="panel panel-dark">
            <svg
              className="ink-wobble absolute inset-0 h-full w-full"
              viewBox={`0 0 ${geos.panels[1].w} ${geos.panels[1].h}`}
              aria-hidden="true"
            >
              <path d={rays} fill="#FAFAF7" />
            </svg>
            <div className="panel-body items-center justify-center text-center" style={padFor(geos.panels[1], false)}>
              <p className="percent" style={{ fontSize: percentSize }}>
                {percent}%
              </p>
              <p className="percent-note">Of the voyage</p>
            </div>
          </Cut>

          <Tally geo={geos.panels[2]} label={W < 350 ? "Omnibus owned" : "Omnibus on the shelf"} value={omnibusCount} total={TOTAL_OMNIBUS} big={52} />

          <Cut geo={geos.panels[3]} className="panel">
            <Tag style={cornerOf(geos.panels[3])}>Rank</Tag>
            <div className="panel-body justify-end gap-1" style={padFor(geos.panels[3])}>
              <p className="rank-title" style={{ fontSize: rankSize }}>
                {rank.title}
              </p>
              <p className="rank-next">
                {rank.next ? `Next: ${rank.next.short} at ${Math.round(rank.next.at * 100)}%` : "The top rank"}
              </p>
            </div>
          </Cut>

          <Cut as="button" type="button" geo={geos.go} dark className="go-button" onClick={() => onOpenArc(next.arc.id)}>
            <span className="truncate">{goLabel}</span>
            <span className="flex shrink-0 items-center gap-2">
              {goMore}
              <ArrowRight aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2.8} />
            </span>
          </Cut>

          {/* Ink flicked onto the splash where the first gutter starts, and on
              wide screens where that gutter ends. On phones the second would
              land on the Rank tag, so it's left off. */}
          <Splat x={layout.panels[0][1][0] + 4} y={layout.panels[0][1][1] - 6} r={12} seed={11} />
          {W >= 700 && <Splat x={layout.panels[0][2][0] + 5} y={layout.panels[0][2][1] + 6} r={9} seed={23} />}
        </>
      )}
    </div>
  );
}
