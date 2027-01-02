import { memo, useState } from "react";
import { Place } from "../art/marks";
import { arcEpisodes, lastEpisode } from "../data";
import { pop, usePaint } from "../hooks";

const COLUMNS = 10;
const STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS };

// An arc's episodes, ten to a row like a calendar, so episode 234 is always
// under 224. Watched ones join up into unbroken runs. See usePaint for all the
// ways to mark them. With a keyboard, Tab reaches the grid once and the arrow
// keys move around inside it.
export default memo(function EpisodeGrid({ arc, seen, upNext, onSet }) {
  const watched = new Set(seen);
  const last = lastEpisode(arc);
  const [picked, setPicked] = useState(null);
  const { ref, handlers, onKeyClick } = usePaint(
    (n) => watched.has(n),
    (numbers, value, cells) => {
      onSet(numbers, value);
      cells.forEach((cell) => pop(cell.firstElementChild));
    }
  );
  const tabStop = picked ?? (upNext >= arc.start && upNext <= last ? upNext : arc.start);

  function onKeyDown(event) {
    const step = STEPS[event.key];
    // With another key held down, the arrows belong to the browser.
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const to = Number(event.target.dataset.n) + step;
    if (to >= arc.start && to <= last) ref.current.querySelector(`[data-n="${to}"]`).focus();
  }

  return (
    <div
      ref={ref}
      {...handlers}
      className="episodes"
      role="group"
      aria-label={`Episodes in ${arc.name}`}
      onKeyDown={onKeyDown}
      onFocus={(event) => event.target.dataset.n && setPicked(Number(event.target.dataset.n))}
    >
      {arcEpisodes(arc).map((n) => {
        const column = (n - 1) % COLUMNS;
        const on = watched.has(n);
        const starts = on && (column === 0 || !watched.has(n - 1));
        const ends = on && (column === COLUMNS - 1 || !watched.has(n + 1));
        return (
          <button
            key={n}
            type="button"
            data-n={n}
            className={`episode ${starts ? "run-starts" : ""} ${ends ? "run-ends" : ""} ${n === upNext ? "episode-next" : ""}`}
            style={n === arc.start ? { gridColumnStart: column + 1 } : undefined}
            tabIndex={n === tabStop ? 0 : -1}
            aria-label={n === upNext ? `Episode ${n}, next up` : `Episode ${n}`}
            aria-pressed={on}
            onClick={onKeyClick}
          >
            <span>{n}</span>
            {n === upNext && <Place className="episode-place" />}
          </button>
        );
      })}
    </div>
  );
});
