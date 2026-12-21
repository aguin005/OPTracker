import { arcEpisodes } from "../data";
import { pop, usePaint } from "../hooks";

// The episode tiles for one arc. See usePaint for all the ways to mark them.
export default function EpisodeGrid({ arc, seen, upNext, onSet }) {
  const watched = new Set(seen);
  const { ref, painting, handlers, onKeyClick } = usePaint(
    (n) => watched.has(n),
    (n, value, tile) => {
      onSet(n, value);
      pop(tile);
    }
  );

  return (
    <div ref={ref} {...handlers} className={`episodes ${painting ? "painting" : ""}`}>
      {arcEpisodes(arc).map((n) => (
        <button
          key={n}
          type="button"
          data-n={n}
          className={`episode ${n === upNext ? "episode-next" : ""}`}
          aria-label={n === upNext ? `Episode ${n}, next up` : `Episode ${n}`}
          aria-pressed={watched.has(n)}
          onClick={onKeyClick}
        >
          <span>{n}</span>
        </button>
      ))}
    </div>
  );
}
