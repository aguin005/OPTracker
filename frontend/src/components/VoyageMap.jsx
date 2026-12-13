import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { ARCS, arcNumber } from "../data";
import { CompassRose, INK, LogPose, PARCHMENT, Ship } from "./Scenery";
import { ProgressBar } from "./ui";

const SEPIA = "#8A5A2B";
const SAND = "#F1D9A0";
const SEA = "#1F7A99";
const RED = "#D42A2A";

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

// Islands you've reached are painted in their arc's colors and shaded with
// halftone dots. Cleared ones fly a pirate flag, the next one is marked with
// a red X, and the ones still ahead are only sketched in sepia.
function Island({ arc, state, dotsId }) {
  const Icon = arc.icon;
  const ahead = state === "ahead";
  const line = ahead ? SEPIA : INK;
  const hill = "M7 46 C11 29 20 15 32 13 C44 15 53 29 57 46 Z";
  return (
    <span className="island relative block">
      {state === "next" && <span className="island-ring motion-loop" />}
      <svg viewBox="0 0 64 56" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M2 50 q8 -4 16 0 t16 0 t16 0 t14 0" fill="none" stroke={ahead ? SEPIA : SEA} strokeWidth="2" opacity="0.7" />
        <path
          d={hill}
          fill={ahead ? PARCHMENT : arc.mood.land}
          stroke={line}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray={ahead ? "4 3" : undefined}
        />
        {!ahead && <path d={hill} fill={`url(#${dotsId})`} />}
        <ellipse
          cx="32"
          cy="45.5"
          rx="26"
          ry="6"
          fill={ahead ? PARCHMENT : SAND}
          stroke={line}
          strokeWidth="2.5"
          strokeDasharray={ahead ? "4 3" : undefined}
        />
      </svg>
      <Icon
        aria-hidden="true"
        className="absolute left-1/2 top-[48%] h-[36%] w-[31%] -translate-x-1/2 -translate-y-1/2"
        style={{ color: line }}
        strokeWidth={2.5}
      />
      {state === "cleared" && (
        <svg viewBox="0 0 20 26" className="island-flag absolute" aria-hidden="true">
          <path d="M4 25 V3" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <g className="flag-cloth motion-loop">
            <path d="M5 3 L18 4.5 L16 8 L18 11.5 L5 12 Z" fill={INK} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="10.5" cy="7.5" r="2" fill={PARCHMENT} />
          </g>
        </svg>
      )}
      {state === "next" && (
        <svg viewBox="0 0 24 24" className="island-x absolute" aria-hidden="true">
          <path d="M4 4 L20 20 M20 4 L4 20" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M4 4 L20 20 M20 4 L4 20" stroke={RED} strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

// The dotted route for one layout, plus the red dashes already sailed: a line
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

// The voyage as a treasure map: one island per arc along a dotted route, the
// ship anchored at the first one you haven't finished, and a Log Pose
// underneath pointing the way to that next island.
export default function VoyageMap({ watchedByArc, onSelectArc }) {
  // useId can include characters like ":" or "«" that don't survive inside url(#...).
  const dotsId = `dots${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const stops = ARCS.map((arc, index) => {
    const watched = watchedByArc[arc.id]?.length ?? 0;
    return { arc, index, watched, cleared: watched >= arc.episodes };
  });
  const nextIndex = stops.findIndex((stop) => !stop.cleared);
  const allClear = nextIndex === -1;
  const next = stops[allClear ? stops.length - 1 : nextIndex];
  const clearedCount = stops.filter((stop) => stop.cleared).length;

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
    <div className="rope-frame">
      <div className="treasure-map px-3 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <pattern id={dotsId} width="4.5" height="4.5" patternUnits="userSpaceOnUse">
              <circle cx="2.25" cy="2.25" r="0.85" fill={INK} opacity="0.32" />
            </pattern>
          </defs>
        </svg>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="map-cartouche inline-block">Chart of the Grand Line</p>
            <p className="log-label mt-1 pl-1">
              {clearedCount} of {stops.length} arcs cleared
            </p>
          </div>
          <CompassRose className="map-compass motion-loop h-10 w-10 shrink-0 sm:h-12 sm:w-12" />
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
                    aria-label={`${arc.name}, ${watched} of ${arc.episodes} episodes watched${cleared ? ", cleared" : ""}`}
                    className="island-button"
                  >
                    <Island arc={arc} state={state} dotsId={dotsId} />
                  </button>
                  <span aria-hidden="true" className={`island-name ${state === "next" ? "island-name-next" : ""}`}>
                    {arc.short}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="log-pose-card mt-3 flex flex-col gap-4 p-3 sm:mt-4 sm:flex-row sm:items-center sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <LogPose className="h-16 w-16 shrink-0 sm:h-[4.5rem] sm:w-[4.5rem]" />
            <div className="min-w-0 flex-1">
              <p className="log-label">{allClear ? "Voyage complete" : "Next island"}</p>
              <p className="mt-0.5 flex min-w-0 items-baseline gap-2">
                <span className="shrink-0 font-poster text-sm text-sepia">Arc {arcNumber(next.index)}</span>
                <span className="truncate font-display text-2xl leading-tight text-ink sm:text-3xl">{next.arc.name}</span>
              </p>
              <p className="text-sm leading-snug text-ink/70">{note}</p>
              {!allClear && (
                <div className="mt-2 flex items-center gap-3">
                  <ProgressBar value={next.watched / next.arc.episodes} label={`${next.arc.name} progress`} className="flex-1" />
                  <span className="shrink-0 font-poster text-xs text-ink/80">
                    {next.watched} / {next.arc.episodes}
                  </span>
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectArc(next.arc.id)}
            className="pirate-button inline-flex items-center justify-center gap-2"
          >
            {allClear ? "Open" : next.watched > 0 ? "Continue" : "Start"}
            <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}
