import { useEffect, useRef } from "react";
import { arcArt } from "../art";
import { ARCS } from "../data";
import Dialog from "./Dialog";
import EpisodeGrid from "./EpisodeGrid";
import Print from "./Print";

// One arc, full screen: its picture on one side and its episodes on the other,
// so you can watch the picture colour in as you mark them.
export default function ArcView({ arc, seen, upNext, onSet, onSetAll, onGoTo, onClose }) {
  const scroller = useRef(null);
  const index = ARCS.indexOf(arc);
  const before = ARCS[index - 1];
  const after = ARCS[index + 1];
  const cleared = seen.length >= arc.episodes;

  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [arc.id]);

  return (
    <Dialog className="arc" labelledBy="arc-title" onClose={onClose}>
      <div ref={scroller} className="arc-scroll" style={{ "--fill": arc.colour }}>
        <div className="arc-picture">
          <Print key={arc.id} art={arcArt(arc.id)} arc={arc} seen={seen} lazy={false} />
          <span className="arc-kanji" lang="ja" aria-hidden="true">{arc.kanji}</span>
          <h2 id="arc-title" className="arc-title" tabIndex={-1} data-start>{arc.name}</h2>
        </div>

        <div className="arc-log">
          <div className="arc-bar">
            <p className="arc-count" aria-live="polite">
              <b>{seen.length}</b> of {arc.episodes} watched
            </p>
            <button type="button" className="button" onClick={() => onSetAll(arc, !cleared)}>{cleared ? "Unmark all" : "Mark all"}</button>
          </div>
          <p className="arc-story">
            {arc.tagline}. {arc.current ? "Still airing. " : ""}Tap an episode to mark it, or hold and drag to mark a run.
          </p>
          <EpisodeGrid key={arc.id} arc={arc} seen={seen} upNext={upNext} onSet={onSet} />
          <nav className="arc-turn" aria-label="Other arcs">
            {before ? <button type="button" className="button" onClick={() => onGoTo(before.id)}><small>Previous arc</small>{before.short}</button> : <span />}
            {after && <button type="button" className="button" onClick={() => onGoTo(after.id)}><small>Next arc</small>{after.short}</button>}
          </nav>
        </div>
      </div>
      <button type="button" className="button arc-close" onClick={onClose}>Close</button>
    </Dialog>
  );
}
