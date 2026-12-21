import { useEffect, useRef, useState } from "react";
import { coverArt, lettering } from "../art";
import { TOTAL_EPISODES, count, kanjiNumber } from "../data";

// How long "Undo" stays on offer after marking an episode.
const UNDO_MS = 7000;

// The colour page: the ship coming at you, the title, and the one thing you
// came to do, which is log the next episode.
export default function Cover({ next, watched, onMark, onOpenArc, onCatchUp }) {
  const [marked, setMarked] = useState(null); // { episode, hit }
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  function mark() {
    const { episode } = next;
    onMark(episode, true);
    setMarked((old) => ({ episode, hit: (old?.hit ?? 0) + 1 }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMarked(null), UNDO_MS);
  }

  function undo() {
    clearTimeout(timer.current);
    onMark(marked.episode, false);
    setMarked(null);
  }

  const { arc, episode, allClear } = next;
  return (
    <header className="cover">
      <div className="cover-art" aria-hidden="true">
        {coverArt.map(({ sheet, wide, tall }) => (
          <picture key={sheet} className={`cover-${sheet}`}>
            <source media="(min-aspect-ratio: 1/1)" srcSet={wide} />
            <img src={tall} alt="" fetchPriority="high" draggable="false" />
          </picture>
        ))}
      </div>

      <h1 className="cover-title">
        <img src={lettering("title")} alt="One Piece Tracker" width="940" height="490" draggable="false" />
      </h1>

      <section className="next" aria-label="Next episode">
        <div className="next-paper">
          {allClear ? (
            <div className="next-words">
              <p className="next-place">Voyage complete</p>
              <p className="next-title">All {count(TOTAL_EPISODES)}</p>
              <p className="next-place">episodes watched</p>
            </div>
          ) : (
            <>
              <p className="next-kanji" lang="ja" aria-hidden="true">
                第{kanjiNumber(episode)}話
              </p>
              <div className="next-words">
                <p className="next-place">{watched ? "Next up in" : "Set sail in"} {arc.name}</p>
                <p className="next-title" key={episode}>Episode {count(episode)}</p>
                <div className="next-buttons">
                  <button type="button" className="button button-red" onClick={mark}>Mark watched</button>
                  <button type="button" className="button" onClick={() => onOpenArc(arc.id)}>Open arc</button>
                </div>
                <p className="next-foot" role="status">
                  {marked ? (
                    <>
                      Episode {count(marked.episode)} watched. <button type="button" className="link" onClick={undo}>Undo</button>
                    </>
                  ) : (
                    <>
                      {watched ? "Further along?" : "Already on your way?"}{" "}
                      <button type="button" className="link" onClick={onCatchUp}>Catch up</button>
                    </>
                  )}
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      {marked && <img key={marked.hit} className="slam" src={lettering("don")} alt="" draggable="false" />}
    </header>
  );
}
