import { Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { ARCS, arcNumber } from "../data";
import EpisodeGrid from "./EpisodeGrid";
import { CloseButton, ProgressBar, Sheet } from "./ui";

// One arc's page in the logbook, opened over the rest of the page: a header
// in the arc's color, every episode as a tile to tick off, and at the bottom
// buttons for the arcs on either side and for marking the whole arc.
export default function ArcSheet({ arc, watchedList, onClose, onGoTo, onMarkArc, onPaintEpisode }) {
  const index = ARCS.indexOf(arc);
  const previous = ARCS[index - 1];
  const next = ARCS[index + 1];
  const count = watchedList.length;
  const cleared = count >= arc.episodes;
  const Icon = arc.icon;

  return (
    <Sheet label={`${arc.name} episodes`} onClose={onClose} style={{ "--deep": arc.mood.deep, "--sky": arc.mood.sky }}>
      <header className="sheet-head px-4 pb-6 pt-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="sheet-icon grid shrink-0 place-items-center">
            <Icon className="h-6 w-6" strokeWidth={2.5} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-poster text-xs tracking-[0.12em] opacity-90">
              Arc {arcNumber(index)} ·{" "}
              <span className="whitespace-nowrap">
                Episodes {arc.start}-{arc.start + arc.episodes - 1}
              </span>
            </p>
            <h2 className="font-display text-3xl leading-none sm:text-4xl">{arc.name}</h2>
            <p className="mt-1 text-sm opacity-90">{arc.tagline}</p>
          </div>
          <CloseButton onClick={onClose} />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={count / arc.episodes} label={`${arc.name} progress`} className="flex-1" />
          <span className="shrink-0 font-poster text-sm">
            {count} / {arc.episodes}
          </span>
        </div>
      </header>

      <div key={arc.id} className="sheet-body page-turn motion-once px-4 pb-5 pt-2 sm:px-6">
        <p className="scribble mb-3 text-sm">
          <span className="[@media(pointer:coarse)]:hidden">Click episodes as you watch them, or drag across a run.</span>
          <span className="hidden [@media(pointer:coarse)]:inline">
            Tap episodes as you watch them, or press and hold one, then drag across a run.
          </span>
        </p>
        <EpisodeGrid arc={arc} watchedSet={new Set(watchedList)} onPaint={onPaintEpisode} />
      </div>

      <footer className="sheet-foot flex items-center gap-2 px-3 pt-3 sm:px-5">
        <button
          type="button"
          onClick={() => previous && onGoTo(previous.id)}
          disabled={!previous}
          aria-label={previous ? `Previous arc: ${previous.name}` : "No previous arc"}
          className="pirate-button pirate-button-light pirate-button-small sheet-nav flex min-w-0 flex-1 items-center justify-start gap-1"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={3} />
          <span className="truncate">{previous ? previous.short : "First arc"}</span>
        </button>
        <button
          type="button"
          onClick={(event) => onMarkArc(arc, !cleared, event.currentTarget)}
          className="pirate-button pirate-button-small flex shrink-0 items-center justify-center gap-1.5"
        >
          {cleared ? (
            <RotateCcw aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
          ) : (
            <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
          )}
          {cleared ? "Unmark all" : "Mark all"}
        </button>
        <button
          type="button"
          onClick={() => next && onGoTo(next.id)}
          disabled={!next}
          aria-label={next ? `Next arc: ${next.name}` : "No next arc"}
          className="pirate-button pirate-button-light pirate-button-small sheet-nav flex min-w-0 flex-1 items-center justify-end gap-1"
        >
          <span className="truncate">{next ? next.short : "Last arc"}</span>
          <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={3} />
        </button>
      </footer>
    </Sheet>
  );
}
