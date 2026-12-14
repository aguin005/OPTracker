import { useId } from "react";
import { ArrowRight } from "lucide-react";
import { ARCS, arcNumber } from "../data";
import { burst, INK, PAPER } from "../pen";
import { SHAPES } from "../panels";
import { Cut, Tag } from "./manga";
import { CompassRose, Ship } from "./Scenery";
import { ProgressBar } from "./ui";

// Phones and tablets lay the islands out in rows of four, every other row
// running right to left so the route winds back like a board game path. From
// the lg breakpoint up (1024px, matching the CSS) they all fit on one line.
const NARROW_COLS = 4;
const WIDE_COLS = ARCS.length;

// Where island `index` sits in a layout `cols` wide, as a 1-based [column, row].
function spot(index, cols) {
  const row = Math.floor(index / cols);
  const step = index % cols;
  return [row % 2 === 0 ? step + 1 : cols - step, row + 1];
}

const HILL = "M7 46 C11 29 20 15 32 13 C44 15 53 29 57 46 Z";
const NEXT_RING = burst(32, 33, 34, 27, 12, 5, 0.2);

// Islands you've cleared are inked solid and fly a flag, the next one is
// cross-hatched inside a spiky burst, and the ones still ahead are
// only pencilled in with a dashed line.
function Island({ state, toneId }) {
  const ahead = state === "ahead";
  return (
    <span className="island relative block">
      <svg viewBox="0 0 64 56" className="ink-wobble-fine absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {state === "next" && <path d={NEXT_RING} className="island-burst motion-loop" />}
        <path d="M2 51 q8 -4 16 0 t16 0 t16 0 t14 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <path
          d={HILL}
          fill={state === "cleared" ? INK : state === "next" ? `url(#${toneId})` : PAPER}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray={ahead ? "4 3" : undefined}
        />
        {state === "cleared" && <path d="M20 30 q5 -9 12 -11" fill="none" stroke={PAPER} strokeWidth="1.8" strokeLinecap="round" />}
        <ellipse cx="32" cy="45.5" rx="26" ry="6" fill={PAPER} stroke={INK} strokeWidth="2.5" strokeDasharray={ahead ? "4 3" : undefined} />
      </svg>
      {state === "cleared" && (
        <svg viewBox="0 0 20 26" className="island-flag absolute" aria-hidden="true">
          <path d="M4 25 V3" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <g className="flag-cloth motion-loop">
            <path d="M5 3 L18 4.5 L16 8 L18 11.5 L5 12 Z" fill={INK} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="10.5" cy="7.5" r="2" fill={PAPER} />
          </g>
        </svg>
      )}
    </span>
  );
}

// The dotted route for one layout, plus the solid line already sailed: a line
// along each row of islands, and a drop at the row's end down to the next row.
function Route({ cols, sailedTo, className }) {
  const rows = Math.ceil(ARCS.length / cols);
  const x = (col) => ((col - 0.5) / cols) * 100;
  const y = (row) => `calc(${row} * (var(--row-h) + var(--row-gap)) + var(--lane) + var(--isl-h) / 2 - 1.5px)`;
  const pieces = [];

  for (let row = 0; row < rows; row++) {
    const first = row * cols;
    const last = Math.min(first + cols, ARCS.length) - 1;
    const [startCol] = spot(first, cols);
    const [endCol] = spot(last, cols);
    const reverse = row % 2 === 1;
    const along = (toCol) => ({ left: `${Math.min(x(startCol), x(toCol))}%`, width: `${Math.abs(x(toCol) - x(startCol))}%`, top: y(row) });

    pieces.push(
      <span key={`row${row}`} className={`route-dots motion-loop ${reverse ? "route-dots-reverse" : ""}`} style={along(endCol)} />
    );
    if (sailedTo > first) {
      pieces.push(<span key={`sailed${row}`} className="route-sailed" style={along(spot(Math.min(sailedTo, last), cols)[0])} />);
    }
    if (row < rows - 1) {
      pieces.push(
        <span
          key={`drop${row}`}
          className={sailedTo > last ? "route-drop route-drop-sailed" : "route-drop"}
          style={{ left: `calc(${x(endCol)}% - 1.5px)`, top: y(row), height: "calc(var(--row-h) + var(--row-gap))" }}
        />
      );
    }
  }

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {pieces}
    </div>
  );
}

// On phones the chart bleeds off both sides of the page, so only its top and
// bottom edges are framed. Wider screens frame all four sides.
function chartShape(w, h) {
  const points = [[0, 14], [w, 0], [w, h], [0, h - 10]];
  return w < 660 ? { points, edges: [[0, 1], [2, 3]] } : points;
}

// The voyage as a sea chart: one island per arc along a route, the ship at
// the first one you haven't finished, and a card under it with that island.
export default function VoyageMap({ watchedByArc, next, onSelectArc }) {
  // useId can include characters like ":" or "«" that don't survive inside url(#...).
  const toneId = `tone${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const stops = ARCS.map((arc, index) => {
    const watched = watchedByArc[arc.id]?.length ?? 0;
    return { arc, index, watched, cleared: watched >= arc.episodes };
  });
  const clearedCount = stops.filter((stop) => stop.cleared).length;
  const { allClear } = next;

  const [shipColNarrow, shipRowNarrow] = spot(next.index, NARROW_COLS);
  const [shipColWide] = spot(next.index, WIDE_COLS);
  const shipPosition = {
    "--n-x": (shipColNarrow - 0.5) / NARROW_COLS,
    "--n-row": shipRowNarrow - 1,
    // On rows that run right to left, the ship turns around to face that way.
    "--n-flip": shipRowNarrow % 2 === 0 ? -1 : 1,
    "--w-x": (shipColWide - 0.5) / WIDE_COLS,
  };

  let note = next.arc.tagline;
  if (allClear) {
    note = next.arc.current
      ? `You're caught up. ${next.arc.name} is still airing, so more islands are on the way.`
      : "Every arc cleared.";
  }

  return (
    <div>
      <Cut shape={chartShape} className="chart panel -mx-[10px] sm:mx-0">
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <pattern id={toneId} width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
              <path d="M-1 1.7 H4.4 M1.7 -1 V4.4" fill="none" stroke={INK} strokeWidth="0.85" />
            </pattern>
          </defs>
        </svg>

        <div className="relative px-[22px] pb-5 pt-7 sm:px-7 sm:pb-7">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Tag>Chart of the Grand Line</Tag>
              <p className="chart-count mt-2">
                {clearedCount} of {stops.length} arcs cleared
              </p>
            </div>
            <CompassRose className="map-compass motion-loop h-11 w-11 shrink-0 sm:h-12 sm:w-12" />
          </div>

          <div className="voyage-map" style={shipPosition}>
            <Route cols={NARROW_COLS} sailedTo={next.index} className="lg:hidden" />
            <Route cols={WIDE_COLS} sailedTo={next.index} className="hidden lg:block" />

            <div aria-hidden="true" className="voyage-ship">
              <div className="voyage-ship-turn">
                <div className="ship-bob motion-loop">
                  <Ship className="h-auto w-full" />
                </div>
              </div>
            </div>

            <ol className="voyage-grid relative">
              {stops.map(({ arc, index, watched, cleared }) => {
                const state = cleared ? "cleared" : index === next.index ? "next" : "ahead";
                const [colNarrow, rowNarrow] = spot(index, NARROW_COLS);
                const [colWide] = spot(index, WIDE_COLS);
                return (
                  <li key={arc.id} className="voyage-stop" style={{ "--cn": colNarrow, "--rn": rowNarrow, "--cw": colWide }}>
                    <button
                      type="button"
                      onClick={() => onSelectArc(arc.id)}
                      title={arc.name}
                      aria-label={`${arc.name}, ${watched} of ${arc.episodes} episodes watched${cleared ? ", cleared" : ""}${
                        state === "next" ? ", next stop" : ""
                      }${arc.current ? ", airing now" : ""}`}
                      className="island-button"
                    >
                      <Island state={state} toneId={toneId} />
                      {arc.current && (
                        <span aria-hidden="true" className="island-airing">
                          Airing
                        </span>
                      )}
                    </button>
                    <span aria-hidden="true" className={`island-name ${state === "next" ? "island-name-next" : ""}`}>
                      {arc.short}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Cut>

      <Cut shape={SHAPES.topRise} className="panel next-card mt-3 sm:mt-4">
        <div className="flex flex-col gap-4 px-4 pb-4 pt-6 sm:flex-row sm:items-end sm:px-5 sm:pb-5">
          <div className="min-w-0 flex-1">
            <Tag>{allClear ? "Voyage complete" : "Next island"}</Tag>
            <p className="mt-2 flex min-w-0 items-baseline gap-2">
              <span className="next-arc-number shrink-0">Arc {arcNumber(next.index)}</span>
              <span className="next-arc-name truncate">{next.arc.name}</span>
            </p>
            <p className="next-arc-note">{note}</p>
            {!allClear && (
              <div className="mt-3 flex items-center gap-3">
                <ProgressBar value={next.watched / next.arc.episodes} label={`${next.arc.name} progress`} className="flex-1" />
                <span className="next-arc-count shrink-0">
                  {next.watched} / {next.arc.episodes}
                </span>
              </div>
            )}
          </div>
          <Cut as="button" type="button" shape={SHAPES.slant} dark onClick={() => onSelectArc(next.arc.id)} className="go-button go-button-small">
            {allClear ? "Open log" : next.watched > 0 ? "Continue" : "Start"}
            <ArrowRight aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2.8} />
          </Cut>
        </div>
      </Cut>
    </div>
  );
}
