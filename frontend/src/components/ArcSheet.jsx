import { Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { ARCS, arcNumber } from "../data";
import { SHAPES } from "../panels";
import { speedLines } from "../pen";
import EpisodeGrid from "./EpisodeGrid";
import { Cut, Narration, Placard } from "./manga";
import { CloseButton, ProgressBar, Sheet } from "./ui";

const SPEED = speedLines(0, 200, 0, 100, 46, 3);
const footShape = (w, h) => ({ points: [[0, 12], [w, 0], [w, h], [0, h]], edges: [[0, 1]] });

// One arc's page in the logbook, opened over the rest of the page: a black
// title panel with speed lines and the arc's name in kanji, every episode as
// a tile to tick off, and at the bottom buttons for the arcs on either side
// and for marking the whole arc.
export default function ArcSheet({ arc, watchedList, onClose, onGoTo, onMarkArc, onPaintEpisode }) {
  const index = ARCS.indexOf(arc);
  const previous = ARCS[index - 1];
  const next = ARCS[index + 1];
  const count = watchedList.length;
  const cleared = count >= arc.episodes;

  return (
    <Sheet label={`${arc.name} episodes`} onClose={onClose}>
      <Cut as="header" shape={SHAPES.bottomRise} dark className="sheet-head">
        <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="sheet-speed ink-wobble" aria-hidden="true">
          <path d={SPEED} />
        </svg>
        <div className="relative flex items-start gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="min-w-0 flex-1">
            <p className="kicker">
              Arc {arcNumber(index)},{" "}
              <span className="whitespace-nowrap">
                episodes {arc.start}-{arc.start + arc.episodes - 1}
              </span>
            </p>
            <h2 className="sheet-title">{arc.name}</h2>
            <p className="sheet-tagline">{arc.tagline}</p>
          </div>
          <Placard light className="sheet-placard">
            {arc.kanji}
          </Placard>
          <CloseButton onClick={onClose} className="icon-button-light" />
        </div>
        <div className="relative flex items-center gap-3 px-4 pb-8 pt-3 sm:px-6">
          <ProgressBar value={count / arc.episodes} label={`${arc.name} progress`} light className="flex-1" />
          <span className="sheet-count shrink-0">
            {count} / {arc.episodes}
          </span>
        </div>
      </Cut>

      <div key={arc.id} className="sheet-body page-turn motion-once px-4 pb-5 pt-1 sm:px-6">
        <Narration className="mb-3">
          <span className="[@media(pointer:coarse)]:hidden">Click episodes as you watch them, or drag across a run.</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Tap episodes as you watch them, or hold one, then drag across a run.</span>
        </Narration>
        <EpisodeGrid arc={arc} watchedSet={new Set(watchedList)} onPaint={onPaintEpisode} />
      </div>

      <Cut as="footer" shape={footShape} className="sheet-foot">
        <div className="flex items-center gap-2 px-3 pb-3 pt-5 sm:px-5">
          <button
            type="button"
            onClick={() => previous && onGoTo(previous.id)}
            disabled={!previous}
            aria-label={previous ? `Previous arc: ${previous.name}` : "No previous arc"}
            className="btn sheet-nav flex min-w-0 flex-1 items-center justify-start gap-1"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={3} />
            <span className="truncate max-[359px]:sr-only">{previous ? previous.short : "First arc"}</span>
          </button>
          <button
            type="button"
            onClick={(event) => onMarkArc(arc, !cleared, event.currentTarget)}
            className="btn btn-dark flex shrink-0 items-center justify-center gap-1.5"
          >
            {cleared ? (
              <RotateCcw aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
            ) : (
              <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
            )}
            {cleared ? "Unmark all" : `Mark all ${arc.episodes}`}
          </button>
          <button
            type="button"
            onClick={() => next && onGoTo(next.id)}
            disabled={!next}
            aria-label={next ? `Next arc: ${next.name}` : "No next arc"}
            className="btn sheet-nav flex min-w-0 flex-1 items-center justify-end gap-1"
          >
            <span className="truncate max-[359px]:sr-only">{next ? next.short : "Last arc"}</span>
            <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={3} />
          </button>
        </div>
      </Cut>
    </Sheet>
  );
}
